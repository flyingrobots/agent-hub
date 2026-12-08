import { join } from "node:path";
import { BoundaryError } from "../errors.ts";
import { validateSpecRefs } from "../env-refs.ts";
import { compileCodexRefs } from "../mcp-normalize.ts";
import type { FileSystemPort } from "../ports/file-system.ts";
import { normalizeCodexComparable } from "../toml-edit.ts";
import type { McpServerSpec, McpTransport } from "../types.ts";
import { AgentAdapter, type AgentLinkRoot, type PrimitiveKind } from "./base.ts";
import { loadTomlMcpFile, renderTomlMcpFile } from "./mcp-file-io.ts";
import type { McpFileLoad, McpRenderInput, NativeMcpEntry } from "./native-mcp.ts";
import { renderCodexTomlAgent, targetExtra } from "./primitive-render.ts";

function checkRefs(spec: McpServerSpec, serverName: string, sourceLabel: string): void {
  try {
    validateSpecRefs(spec);
  } catch (err) {
    throw new BoundaryError(
      `${sourceLabel}: MCP "${serverName}": ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

export class CodexAgentAdapter extends AgentAdapter {
  readonly id = "codex" as const;
  readonly label = "Codex";

  constructor(root: string, fs: FileSystemPort) {
    super(root, fs);
  }

  linkRoots(): readonly AgentLinkRoot[] {
    return [{ root: this.root, rulesRel: "AGENTS.md", skillsRel: "skills" }];
  }

  mcpConfigPath(): string {
    return join(this.root, "config.toml");
  }

  mcpInstallRoot(): string {
    return this.root;
  }

  mcpDefaultMode(): number {
    return 0o600;
  }

  mcpSupportedTransports() {
    return ["stdio", "http"] as const;
  }

  mcpRootKey(): undefined {
    return undefined;
  }

  mcpNestedKey(): undefined {
    return undefined;
  }

  mcpReservedNames(): undefined {
    return undefined;
  }

  compileMcp(
    transport: McpTransport,
    spec: McpServerSpec,
    serverName: string,
    sourceLabel: string,
  ): NativeMcpEntry {
    if (transport === "sse") {
      throw new BoundaryError(
        `${sourceLabel}: Codex does not support SSE transport for MCP "${serverName}" (set overrides.codex.disabled = true or override codex to http/stdio)`,
      );
    }
    checkRefs(spec, serverName, sourceLabel);
    const out: Record<string, unknown> = {};
    if (transport === "stdio") {
      out.command = spec.command;
      if (spec.args && spec.args.length > 0) out.args = spec.args;
      if (spec.env && Object.keys(spec.env).length > 0) out.env = spec.env;
    } else {
      out.url = spec.url;
      if (spec.headers && Object.keys(spec.headers).length > 0) out.http_headers = spec.headers;
    }
    compileCodexRefs(out, spec, serverName, sourceLabel);
    return out;
  }

  normalizeMcpEntry(entry: unknown): NativeMcpEntry {
    return normalizeCodexComparable(entry);
  }

  managedMcpKeys(transport: McpTransport): string[] {
    return transport === "stdio"
      ? ["command", "args", "env", "env_vars"]
      : ["url", "http_headers", "bearer_token_env_var", "env_http_headers"];
  }

  loadMcpFile(configPath: string, optOut: string): McpFileLoad {
    return loadTomlMcpFile(
      configPath,
      (p) => this.fs.readFile(p),
      (p) => this.fs.exists(p),
      optOut,
    );
  }

  renderMcpFile(input: McpRenderInput, optOut: string): string {
    return renderTomlMcpFile(input, this.mcpConfigPath(), optOut);
  }

  commandsDir(): null {
    return null;
  }

  agentsDir(): string {
    return join(this.root, "agents");
  }

  primitiveDestination(kind: PrimitiveKind, name: string): string | null {
    if (kind === "command") return null;
    return join(this.agentsDir(), `${name}.toml`);
  }

  renderPrimitive(
    kind: PrimitiveKind,
    name: string,
    front: Record<string, unknown>,
    body: string,
  ): string | null {
    if (kind === "command") return null;
    const extra = targetExtra(front, this.id);
    const desc = typeof front.description === "string" ? front.description : undefined;
    return renderCodexTomlAgent(name, desc, body, extra);
  }

  override roundTripRequiresTomlWriteback(): boolean {
    return true;
  }

  projectMcpRel(): string {
    return ".codex/config.toml";
  }

  renderProjectMcp(entries: Array<[string, NativeMcpEntry]>): string {
    // Project mode uses the same section renderer as before via toml-edit elsewhere;
    // entries are rendered as mcp_servers tables by the project planner calling compile.
    const blocks: string[] = [];
    for (const [name, entry] of entries) {
      const lines = [`[mcp_servers.${name}]`];
      for (const [k, v] of Object.entries(entry)) {
        if (typeof v === "string") lines.push(`${k} = ${JSON.stringify(v)}`);
        else if (typeof v === "boolean" || typeof v === "number") lines.push(`${k} = ${String(v)}`);
        else if (Array.isArray(v)) lines.push(`${k} = ${JSON.stringify(v)}`);
        else if (v && typeof v === "object") {
          for (const [ik, iv] of Object.entries(v as Record<string, unknown>)) {
            if (typeof iv === "string") lines.push(`${k}.${ik} = ${JSON.stringify(iv)}`);
          }
        }
      }
      blocks.push(lines.join("\n"));
    }
    return `${blocks.join("\n\n")}\n`;
  }
}
