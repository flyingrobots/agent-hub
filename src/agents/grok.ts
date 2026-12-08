import { join } from "node:path";
import { BoundaryError } from "../errors.ts";
import { mapSpecRefs, validateSpecRefs } from "../env-refs.ts";
import { normalizeGrokComparable } from "../mcp-normalize.ts";
import type { FileSystemPort } from "../ports/file-system.ts";
import type { McpServerSpec, McpTransport } from "../types.ts";
import { AgentAdapter, type AgentLinkRoot, type PrimitiveKind } from "./base.ts";
import { loadTomlMcpFile, renderTomlMcpFile } from "./mcp-file-io.ts";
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

export class GrokAgentAdapter extends AgentAdapter {
  readonly id = "grok" as const;
  readonly label = "Grok Build";

  constructor(root: string, fs: FileSystemPort) {
    super(root, fs);
  }

  linkRoots(): readonly AgentLinkRoot[] {
    return [{ root: this.root, rulesRel: "rules/AGENTS.md", skillsRel: "skills" }];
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
    return ["stdio", "http", "sse"] as const;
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
    rawSpec: McpServerSpec,
    serverName: string,
    sourceLabel: string,
  ): NativeMcpEntry {
    checkRefs(rawSpec, serverName, sourceLabel);
    const spec = mapSpecRefs(rawSpec, (name) => `\${${name}}`);
    if (transport === "stdio") {
      const out: Record<string, unknown> = { command: spec.command };
      if (spec.args && spec.args.length > 0) out.args = spec.args;
      if (spec.env && Object.keys(spec.env).length > 0) out.env = spec.env;
      return out;
    }
    const out: Record<string, unknown> = { type: transport, url: spec.url };
    if (spec.headers && Object.keys(spec.headers).length > 0) out.headers = spec.headers;
    return out;
  }

  normalizeMcpEntry(entry: unknown): NativeMcpEntry {
    return normalizeGrokComparable(entry);
  }

  managedMcpKeys(transport: McpTransport): string[] {
    return transport === "stdio"
      ? ["command", "args", "env"]
      : ["type", "url", "headers"];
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

  override roundTripRequiresTomlWriteback(): boolean {
    return true;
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
    name: string,
    front: Record<string, unknown>,
    body: string,
  ): string {
    const extra = targetExtra(front, this.id);
    const desc = typeof front.description === "string" ? front.description : undefined;
    const out: Record<string, unknown> = {};
    if (kind === "command") {
      if (desc !== undefined) out.description = desc;
      if (front["argument-hint"] !== undefined) out["argument-hint"] = front["argument-hint"];
    } else {
      out.name = name;
      out.description = desc;
      if (front.model === "inherit") out.model = "inherit";
    }
    Object.assign(out, extra);
    return `${yamlFront(out)}${body}`;
  }
}
