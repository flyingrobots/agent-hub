/**
 * Grok Build target (flyingrobots/agent-hub#98): links under $GROK_HOME, MCP in
 * config.toml [mcp_servers.*] with ${VAR} expansion, and Claude-like primitives.
 */
import { afterEach, describe, expect, test } from "bun:test";
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getStatePaths, loadOwnershipState } from "../src/state.ts";
import { parseTargetSelector, type McpServerSpec, type SyncOptions } from "../src/types.ts";
import { fixedGrokPaths, testAgent } from "./_agents-fixture.ts";
import { runSync } from "./jsonl.ts";

const tempRoots: string[] = [];
afterEach(() => {
  while (tempRoots.length > 0) rmSync(tempRoots.pop()!, { recursive: true, force: true });
});

function sandbox(opts: { grokHomeRel?: string; withGrok?: boolean } = {}) {
  const home = realpathSync(mkdtempSync(join(tmpdir(), "agent-hub-grok-")));
  tempRoots.push(home);
  const hub = join(home, ".agents");
  mkdirSync(join(hub, "skills", "demo"), { recursive: true });
  writeFileSync(join(hub, "AGENTS.md"), "# Hub rules\n");
  writeFileSync(join(hub, "skills", "demo", "SKILL.md"), "---\nname: demo\ndescription: d\n---\n# Demo\n");
  const grokRoot = opts.grokHomeRel ? join(home, opts.grokHomeRel) : join(home, ".grok");
  if (opts.withGrok !== false) {
    mkdirSync(join(grokRoot, "skills"), { recursive: true });
    writeFileSync(join(grokRoot, "config.toml"), 'model = "grok-4.5"\n[models]\ndefault = "grok-4.5"\n');
    chmodSync(join(grokRoot, "config.toml"), 0o600);
  }
  const base: SyncOptions = {
    hubDir: hub,
    homeDir: home,
    xdgConfigHome: join(home, ".config"),
    xdgStateHome: join(home, ".local", "state"),
    ...(opts.grokHomeRel ? { paths: fixedGrokPaths(home, grokRoot, join(home, ".config")) } : {}),
  };
  return { home, hub, grokRoot, base };
}

const compile = (transport: "stdio" | "http" | "sse", spec: McpServerSpec) =>
  testAgent("grok").compileMcp(transport, spec, "srv", "mcp/srv/mcp.json");

describe("Grok Build target (flyingrobots/agent-hub#98)", () => {
  test("parseTargetSelector accepts grok, grok:mcp and grok:links", () => {
    expect(parseTargetSelector("grok")).toEqual({ agent: "grok", domains: ["links", "mcp"] });
    expect(parseTargetSelector("grok:mcp")).toEqual({ agent: "grok", domains: ["mcp"] });
    expect(parseTargetSelector("grok:links")).toEqual({ agent: "grok", domains: ["links"] });
  });

  test("Grok MCP compile maps ${env:NAME} to ${NAME} for stdio, http and sse", () => {
    expect(
      compile("stdio", {
        command: "${env:BIN}",
        args: ["--token", "${env:T}"],
        env: { T: "${env:T}", MODE: "fast" },
      }),
    ).toEqual({
      command: "${BIN}",
      args: ["--token", "${T}"],
      env: { T: "${T}", MODE: "fast" },
    });
    expect(compile("http", { url: "https://h/${env:PATH}", headers: { "X-Key": "${env:KEY}" } })).toEqual({
      type: "http",
      url: "https://h/${PATH}",
      headers: { "X-Key": "${KEY}" },
    });
    expect(compile("sse", { url: "https://h/sse", headers: { Authorization: "Bearer ${env:TOK}" } })).toEqual({
      type: "sse",
      url: "https://h/sse",
      headers: { Authorization: "Bearer ${TOK}" },
    });
  });

  test("sync writes Grok rules and skills under $GROK_HOME and passes --check", () => {
    const { home, hub, grokRoot, base } = sandbox();
    const r = runSync({ ...base, targets: [parseTargetSelector("grok")!] });
    expect(r.exitCode).toBe(0);
    const rules = join(grokRoot, "rules", "AGENTS.md");
    expect(lstatSync(rules).isSymbolicLink()).toBe(true);
    expect(realpathSync(rules)).toBe(realpathSync(join(hub, "AGENTS.md")));
    const skill = join(grokRoot, "skills", "demo");
    expect(lstatSync(skill).isSymbolicLink()).toBe(true);
    expect(realpathSync(skill)).toBe(realpathSync(join(hub, "skills", "demo")));
    expect(runSync({ ...base, targets: [parseTargetSelector("grok")!], checkOnly: true }).exitCode).toBe(0);
    // Unrelated home dirs are untouched when scoped to grok.
    expect(existsSync(join(home, ".claude"))).toBe(false);
  });

  test("sync compiles MCP into config.toml [mcp_servers.*], preserves unrelated tables, and prunes", () => {
    const { grokRoot, hub, base } = sandbox();
    mkdirSync(join(hub, "mcp", "local"), { recursive: true });
    writeFileSync(
      join(hub, "mcp", "local", "mcp.json"),
      JSON.stringify({
        mcp: { command: "/usr/bin/local", args: ["--a"], env: { TOKEN: "${env:TOKEN}" } },
      }),
    );
    mkdirSync(join(hub, "mcp", "remote"), { recursive: true });
    writeFileSync(
      join(hub, "mcp", "remote", "mcp.json"),
      JSON.stringify({ mcp: { transport: "sse", url: "https://mcp.example/sse" } }),
    );

    const r = runSync({ ...base, targets: [parseTargetSelector("grok:mcp")!] });
    expect(r.exitCode).toBe(0);
    const text = readFileSync(join(grokRoot, "config.toml"), "utf8");
    expect(text).toContain('model = "grok-4.5"');
    expect(text).toContain("[models]");
    expect(text).toContain('default = "grok-4.5"');
    const parsed = Bun.TOML.parse(text) as {
      mcp_servers: Record<string, Record<string, unknown>>;
    };
    expect(parsed.mcp_servers.local).toEqual({
      command: "/usr/bin/local",
      args: ["--a"],
      env: { TOKEN: "${TOKEN}" },
    });
    expect(parsed.mcp_servers.remote).toEqual({ type: "sse", url: "https://mcp.example/sse" });
    expect(runSync({ ...base, targets: [parseTargetSelector("grok:mcp")!], checkOnly: true }).exitCode).toBe(0);

    rmSync(join(hub, "mcp", "remote"), { recursive: true, force: true });
    expect(runSync({ ...base, targets: [parseTargetSelector("grok:mcp")!] }).exitCode).toBe(0);
    const after = Bun.TOML.parse(readFileSync(join(grokRoot, "config.toml"), "utf8")) as {
      mcp_servers: Record<string, unknown>;
      models: unknown;
    };
    expect(after.mcp_servers.remote).toBeUndefined();
    expect(after.mcp_servers.local).toBeDefined();
    expect(after.models).toEqual({ default: "grok-4.5" });
  });

  test("absolute GROK_HOME / SyncOptions.grokHome is the root; absent root skips the target", () => {
    const custom = sandbox({ grokHomeRel: "custom-grok" });
    expect(runSync({ ...custom.base, targets: [parseTargetSelector("grok")!] }).exitCode).toBe(0);
    expect(lstatSync(join(custom.grokRoot, "rules", "AGENTS.md")).isSymbolicLink()).toBe(true);
    expect(existsSync(join(custom.home, ".grok"))).toBe(false);

    const missing = sandbox({ withGrok: false });
    expect(runSync({ ...missing.base, targets: [parseTargetSelector("grok")!] }).exitCode).toBe(0);
    expect(existsSync(join(missing.home, ".grok"))).toBe(false);
  });

  test("machine instructions retarget Grok rules/AGENTS.md to the generated file", () => {
    const { home, grokRoot, base } = sandbox();
    const machineDir = join(home, ".config", "agent-hub");
    mkdirSync(machineDir, { recursive: true });
    writeFileSync(join(machineDir, "AGENTS.md"), "# Machine only\n");
    expect(runSync({ ...base, targets: [parseTargetSelector("grok:links")!] }).exitCode).toBe(0);
    const rules = join(grokRoot, "rules", "AGENTS.md");
    const target = readlinkSync(rules);
    const { rulesPath } = getStatePaths(base.hubDir!, home, base.xdgStateHome);
    expect(realpathSync(target)).toBe(realpathSync(rulesPath));
    expect(readFileSync(rulesPath, "utf8")).toContain("# Machine only");
  });

  test("hub commands and agents sync to Grok as Markdown", () => {
    const { grokRoot, hub, base } = sandbox();
    mkdirSync(join(hub, "commands"), { recursive: true });
    mkdirSync(join(hub, "agents"), { recursive: true });
    writeFileSync(
      join(hub, "commands", "review.md"),
      "---\ndescription: Review the current diff\nargument-hint: \"[focus]\"\n---\nReview $ARGUMENTS.\n",
    );
    writeFileSync(
      join(hub, "agents", "reviewer.md"),
      "---\ndescription: A careful code reviewer\nmodel: inherit\n---\nYou review code.\n",
    );
    expect(runSync({ ...base, targets: [parseTargetSelector("grok:links")!] }).exitCode).toBe(0);
    const cmd = readFileSync(join(grokRoot, "commands", "review.md"), "utf8");
    expect(cmd).toContain("description: Review the current diff");
    expect(cmd).toContain("Review $ARGUMENTS.");
    const agent = Bun.YAML.parse(readFileSync(join(grokRoot, "agents", "reviewer.md"), "utf8").split("---")[1]!) as Record<
      string,
      unknown
    >;
    expect(agent).toEqual({ name: "reviewer", description: "A careful code reviewer", model: "inherit" });
    const ledger = loadOwnershipState(getStatePaths(hub, base.homeDir!, base.xdgStateHome).statePath, hub).state;
    expect(Object.keys(ledger.files).some((p) => p.includes(`${grokRoot}/commands/review.md`) || p.endsWith("commands/review.md"))).toBe(
      true,
    );
  });
});
