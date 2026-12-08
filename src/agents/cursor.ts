import { join } from "node:path";
import { BoundaryError } from "../errors.ts";
import { validateSpecRefs } from "../env-refs.ts";
import { normalizeCursorComparable } from "../mcp-normalize.ts";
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

export class CursorAgentAdapter extends AgentAdapter {
  readonly id = "cursor" as const;
  readonly label = "Cursor";

  constructor(root: string, fs: FileSystemPort) {
    super(root, fs);
  }

  linkRoots(): readonly AgentLinkRoot[] {
    return [{ root: this.root, rulesRel: "AGENTS.md", skillsRel: "skills" }];
  }

  mcpConfigPath(): string {
    return join(this.root, "mcp.json");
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
    return "mcpServers";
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
    checkRefs(spec, serverName, sourceLabel);
    if (transport === "stdio") {
      const out: Record<string, unknown> = { type: "stdio", command: spec.command };
      if (spec.args && spec.args.length > 0) out.args = spec.args;
      if (spec.env && Object.keys(spec.env).length > 0) out.env = spec.env;
      return out;
    }
    const out: Record<string, unknown> = { url: spec.url };
    if (spec.headers && Object.keys(spec.headers).length > 0) out.headers = spec.headers;
    return out;
  }

  normalizeMcpEntry(entry: unknown): NativeMcpEntry {
    return normalizeCursorComparable(entry);
  }

  managedMcpKeys(transport: McpTransport): string[] {
    return transport === "stdio"
      ? ["type", "command", "args", "env"]
      : ["url", "headers"];
  }

  assertMcpConfigWritable(configPath: string, beforeKind: "file" | "absent", optOut: string): void {
    assertNoJsoncSibling(configPath, beforeKind, (p) => this.fs.exists(p), optOut);
  }

  loadMcpFile(configPath: string, optOut: string): McpFileLoad {
    return loadJsonMcpFile(
      configPath,
      this.mcpRootKey(),
      undefined,
      undefined,
      (p) => this.fs.exists(p),
      optOut,
    );
  }

  renderMcpFile(input: McpRenderInput, optOut: string): string {
    return renderJsonMcpFile(input, this.mcpRootKey(), undefined, (v, space) =>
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

  acceptsPrimitiveExtra(kind: PrimitiveKind): boolean {
    return kind !== "command";
  }

  renderPrimitive(
    kind: PrimitiveKind,
    name: string,
    front: Record<string, unknown>,
    body: string,
  ): string {
    if (kind === "command") return body;
    const extra = targetExtra(front, this.id);
    const desc = typeof front.description === "string" ? front.description : undefined;
    const out: Record<string, unknown> = { name, description: desc };
    Object.assign(out, extra);
    return `${yamlFront(out)}${body}`;
  }

  projectMcpRel(): string {
    return ".cursor/mcp.json";
  }

  renderProjectMcp(entries: Array<[string, NativeMcpEntry]>): string {
    return `${JSON.stringify({ mcpServers: Object.fromEntries(entries) }, null, 2)}\n`;
  }
}
