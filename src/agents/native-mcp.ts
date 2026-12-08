/**
 * Decoded native MCP shapes at the agent boundary (after JSON/TOML parse).
 */
import type { McpTransport } from "../types.ts";

/** One compiled/native MCP server entry (agent-specific wire keys). */
export type NativeMcpEntry = Readonly<Record<string, unknown>>;

/** Mutable server map while planning a target file. */
export type NativeServerMap = Record<string, unknown>;

export type McpFileKind = "json" | "toml";

/**
 * State loaded from an agent's MCP config file. Format-specific fields stay on
 * subclasses' load results via {@link AgentAdapter.loadMcpFile}.
 */
export type McpFileLoad = {
  readonly originalText: string;
  readonly existingMap: NativeServerMap;
  /** JSON document root (empty for TOML). */
  readonly jsonDoc: Record<string, unknown>;
  /** Object under rootKey before nested resolution (JSON). */
  readonly rootObj: Record<string, unknown>;
  readonly legacyEntries: Record<string, unknown>;
  readonly nestedIsLegacyServer: boolean;
};

export type McpRenderInput = {
  readonly load: McpFileLoad;
  readonly existingMap: NativeServerMap;
  /** TOML rewrite queue: null deletes the server table. */
  readonly serverUpdates: Map<string, NativeMcpEntry | null>;
  /** Nested-layout keys migrated out of the root object. */
  readonly migrated: ReadonlySet<string>;
};

export type SupportedMcpTransports = readonly McpTransport[];
