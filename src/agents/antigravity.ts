import { join } from "node:path";
import { BoundaryError } from "../errors.ts";
import { hasEnvRef, specFields, validateSpecRefs } from "../env-refs.ts";
import { normalizeAntigravityComparable } from "../mcp-normalize.ts";
import type { FileSystemPort } from "../ports/file-system.ts";
import type { McpServerSpec, McpTransport } from "../types.ts";
import { AgentAdapter, SyncSession, type AgentLinkRoot, type PrimitiveKind } from "./base.ts";
import {
  assertNoJsoncSibling,
  loadJsonMcpFile,
  renderJsonMcpFile,
} from "./mcp-file-io.ts";
import type { McpFileLoad, McpRenderInput, NativeMcpEntry } from "./native-mcp.ts";

function checkRefs(spec: McpServerSpec, serverName: string, sourceLabel: string): void {
  try {
    validateSpecRefs(spec);
  } catch (err) {
    throw new BoundaryError(
      `${sourceLabel}: MCP "${serverName}": ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

export class AntigravityAgentAdapter extends AgentAdapter {
  readonly id = "antigravity" as const;
  readonly label = "Antigravity";
  private readonly configRoot: string;

  constructor(root: string, configRoot: string, fs: FileSystemPort) {
    super(root, fs);
    this.configRoot = configRoot;
  }

  linkRoots(): readonly AgentLinkRoot[] {
    return [
      { root: this.root, rulesRel: "GEMINI.md", skillsRel: "skills" },
      { root: this.configRoot, rulesRel: "AGENTS.md", skillsRel: null },
    ];
  }

  protected override planLinks(session: SyncSession): void {
    session.registerLinkRoots(this.id, this.linkRoots());
  }

  mcpConfigPath(): string {
    return join(this.configRoot, "mcp_config.json");
  }

  mcpInstallRoot(): string {
    return this.configRoot;
  }

  mcpDefaultMode(): number {
    return 0o644;
  }

  mcpSupportedTransports() {
    return ["stdio", "http"] as const;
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
    const written = transport === "stdio" ? /^(command|args\[|env\.)/ : /^(url|headers\.)/;
    const ref = specFields(spec).find(([f, v]) => written.test(f) && hasEnvRef(v));
    if (ref) {
      throw new BoundaryError(
        `${sourceLabel}: Antigravity does not expand environment references (\${env:...} in ${ref[0]} of MCP "${serverName}"); use a literal, or set overrides.antigravity.disabled = true`,
      );
    }
    if (transport === "sse") {
      throw new BoundaryError(
        `${sourceLabel}: Antigravity does not support SSE transport for MCP "${serverName}" (set overrides.antigravity.disabled = true or override antigravity to http/stdio)`,
      );
    }
    const out: Record<string, unknown> = {};
    if (transport === "stdio") {
      out.command = spec.command;
      if (spec.args && spec.args.length > 0) out.args = spec.args;
      if (spec.env && Object.keys(spec.env).length > 0) out.env = spec.env;
    } else {
      out.serverUrl = spec.url;
      if (spec.headers && Object.keys(spec.headers).length > 0) out.headers = spec.headers;
    }
    out.disabled = false;
    return out;
  }

  normalizeMcpEntry(entry: unknown): NativeMcpEntry {
    return normalizeAntigravityComparable(entry);
  }

  managedMcpKeys(transport: McpTransport): string[] {
    return transport === "stdio"
      ? ["command", "args", "env", "disabled"]
      : ["serverUrl", "headers", "disabled"];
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

  commandsDir(): null {
    return null;
  }

  agentsDir(): null {
    return null;
  }

  primitiveDestination(_kind: PrimitiveKind, _name: string): null {
    return null;
  }

  renderPrimitive(
    _kind: PrimitiveKind,
    _name: string,
    _front: Record<string, unknown>,
    _body: string,
  ): null {
    return null;
  }
}
