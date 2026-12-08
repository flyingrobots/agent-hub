import { join } from "node:path";
import { BoundaryError } from "../errors.ts";
import { mapSpecRefs, validateSpecRefs } from "../env-refs.ts";
import {
  legacyOpenCodeToCurrent,
  normalizeLegacyOpenCodeComparable,
  normalizeOpenCodeComparable,
} from "../mcp-normalize.ts";
import type { FileSystemPort } from "../ports/file-system.ts";
import type { McpServerSpec, McpTransport } from "../types.ts";
import { AgentAdapter, type AgentLinkRoot, type PrimitiveKind } from "./base.ts";
import {
  assertNoJsoncSibling,
  loadJsonMcpFile,
  renderJsonMcpFile,
} from "./mcp-file-io.ts";
import type { McpFileLoad, McpRenderInput, NativeMcpEntry } from "./native-mcp.ts";
import { targetExtra, yamlFront } from "./primitive-render.ts";

function checkRefs(spec: McpServerSpec, serverName: string, sourceLabel: string): void {
  try {
    validateSpecRefs(spec);
  } catch (err) {
    throw new BoundaryError(
      `${sourceLabel}: MCP "${serverName}": ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

export class OpenCodeAgentAdapter extends AgentAdapter {
  readonly id = "opencode" as const;
  readonly label = "OpenCode";

  constructor(root: string, fs: FileSystemPort) {
    super(root, fs);
  }

  linkRoots(): readonly AgentLinkRoot[] {
    return [{ root: this.root, rulesRel: "AGENTS.md", skillsRel: "skills" }];
  }

  mcpConfigPath(): string {
    return join(this.root, "opencode.json");
  }

  mcpInstallRoot(): string {
    return this.root;
  }

  mcpDefaultMode(): number {
    return 0o600;
  }

  mcpSupportedTransports() {
    return ["stdio", "http", "sse"] as const;
  }

  mcpRootKey(): string {
    return "mcp";
  }

  mcpNestedKey(): string {
    return "servers";
  }

  mcpReservedNames(): readonly string[] {
    return ["servers", "timeout"];
  }

  compileMcp(
    transport: McpTransport,
    rawSpec: McpServerSpec,
    serverName: string,
    sourceLabel: string,
  ): NativeMcpEntry {
    checkRefs(rawSpec, serverName, sourceLabel);
    const spec = mapSpecRefs(rawSpec, (name) => `{env:${name}}`);
    if (transport === "stdio") {
      const out: Record<string, unknown> = {
        type: "local",
        command: [spec.command!, ...(spec.args ?? [])],
      };
      if (spec.env && Object.keys(spec.env).length > 0) out.environment = spec.env;
      return out;
    }
    const out: Record<string, unknown> = { type: "remote", url: spec.url };
    if (spec.headers && Object.keys(spec.headers).length > 0) out.headers = spec.headers;
    return out;
  }

  normalizeMcpEntry(entry: unknown): NativeMcpEntry {
    return normalizeOpenCodeComparable(entry);
  }

  override legacyNormalizeMcpEntry(entry: unknown): NativeMcpEntry {
    return normalizeLegacyOpenCodeComparable(entry);
  }

  override legacyMcpToCurrent(entry: unknown): NativeMcpEntry {
    return legacyOpenCodeToCurrent(entry);
  }

  managedMcpKeys(transport: McpTransport): string[] {
    return transport === "stdio"
      ? ["type", "command", "environment"]
      : ["type", "url", "headers"];
  }

  assertMcpConfigWritable(configPath: string, beforeKind: "file" | "absent", optOut: string): void {
    assertNoJsoncSibling(configPath, beforeKind, (p) => this.fs.exists(p), optOut);
  }

  loadMcpFile(configPath: string, optOut: string): McpFileLoad {
    return loadJsonMcpFile(
      configPath,
      this.mcpRootKey(),
      this.mcpNestedKey(),
      this.mcpReservedNames(),
      (p) => this.fs.exists(p),
      optOut,
    );
  }

  renderMcpFile(input: McpRenderInput, optOut: string): string {
    return renderJsonMcpFile(input, this.mcpRootKey(), this.mcpNestedKey(), (v, space) =>
      space === undefined ? JSON.stringify(v) : JSON.stringify(v, null, space),
    );
  }

  commandsDir(): string {
    return join(this.root, "commands");
  }

  agentsDir(): string {
    return join(this.root, "agents");
  }

  primitiveDestination(kind: PrimitiveKind, name: string): string {
    return join(kind === "command" ? this.commandsDir() : this.agentsDir(), `${name}.md`);
  }

  renderPrimitive(
    kind: PrimitiveKind,
    _name: string,
    front: Record<string, unknown>,
    body: string,
  ): string {
    const extra = targetExtra(front, this.id);
    const desc = typeof front.description === "string" ? front.description : undefined;
    const out: Record<string, unknown> = {};
    if (kind === "command") {
      if (desc !== undefined) out.description = desc;
    } else {
      out.description = desc;
      out.mode = "subagent";
    }
    Object.assign(out, extra);
    return `${yamlFront(out)}${body}`;
  }

  projectMcpRel(): string {
    return "opencode.json";
  }

  renderProjectMcp(entries: Array<[string, NativeMcpEntry]>): string {
    return `${JSON.stringify(
      { $schema: "https://opencode.ai/config.json", mcp: Object.fromEntries(entries) },
      null,
      2,
    )}\n`;
  }
}
