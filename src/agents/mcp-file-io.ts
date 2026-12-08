/**
 * Boundary readers/writers for agent MCP config files (JSON and TOML).
 */
import { McpSyncError } from "../errors.ts";
import { isPlainObject, parseStrictJsonTargetFile } from "../paths.ts";
import { rewriteCodexToml } from "../toml-edit.ts";
import type { McpFileLoad, McpRenderInput, NativeMcpEntry } from "./native-mcp.ts";

export function emptyMcpLoad(): McpFileLoad {
  return {
    originalText: "",
    existingMap: {},
    jsonDoc: {},
    rootObj: {},
    legacyEntries: {},
    nestedIsLegacyServer: false,
  };
}

export function loadTomlMcpFile(
  configPath: string,
  readFile: (path: string) => string,
  exists: (path: string) => boolean,
  optOut: string,
): McpFileLoad {
  if (!exists(configPath)) return emptyMcpLoad();
  const originalText = readFile(configPath);
  let parsed: Record<string, unknown> = {};
  try {
    if (originalText.trim()) parsed = Bun.TOML.parse(originalText) as Record<string, unknown>;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new McpSyncError(`mcp-sync: ${configPath}: invalid TOML (${msg}); ${optOut}`);
  }
  if (parsed.mcp_servers !== undefined && !isPlainObject(parsed.mcp_servers)) {
    throw new McpSyncError(
      `mcp-sync: ${configPath}: "mcp_servers" must be a TOML table; refusing to overwrite; ${optOut}`,
    );
  }
  const existingMap = isPlainObject(parsed.mcp_servers)
    ? { ...(parsed.mcp_servers as Record<string, unknown>) }
    : {};
  return {
    originalText,
    existingMap,
    jsonDoc: {},
    rootObj: {},
    legacyEntries: {},
    nestedIsLegacyServer: false,
  };
}

export function renderTomlMcpFile(input: McpRenderInput, configPath: string, optOut: string): string {
  try {
    return rewriteCodexToml(input.load.originalText, input.serverUpdates);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new McpSyncError(`mcp-sync: ${configPath}: ${msg}; ${optOut}`);
  }
}

export function loadJsonMcpFile(
  configPath: string,
  rootKey: string,
  nestedKey: string | undefined,
  reservedNames: readonly string[] | undefined,
  exists: (path: string) => boolean,
  optOut: string,
): McpFileLoad {
  if (!exists(configPath)) return emptyMcpLoad();
  let parsed: unknown;
  try {
    parsed = parseStrictJsonTargetFile(configPath);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new McpSyncError(`mcp-sync: ${msg}; ${optOut}`);
  }
  if (!isPlainObject(parsed)) {
    throw new McpSyncError(`mcp-sync: ${configPath} must contain a JSON object; ${optOut}`);
  }
  const rawMap = parsed[rootKey];
  if (rawMap !== undefined && !isPlainObject(rawMap)) {
    const foundType = Array.isArray(rawMap) ? "array" : rawMap === null ? "null" : typeof rawMap;
    throw new McpSyncError(
      `mcp-sync: ${configPath}: "${rootKey}" must be a JSON object (found ${foundType}); refusing to overwrite; ${optOut}`,
    );
  }
  const jsonDoc = parsed;
  const rootObj = isPlainObject(rawMap) ? { ...rawMap } : {};
  const legacyEntries: Record<string, unknown> = {};
  let existingMap: Record<string, unknown>;
  let nestedIsLegacyServer = false;

  if (nestedKey) {
    const nested = rootObj[nestedKey];
    if (nested !== undefined && !isPlainObject(nested)) {
      throw new McpSyncError(
        `mcp-sync: ${configPath}: "${rootKey}.${nestedKey}" must be a JSON object; refusing to overwrite; ${optOut}`,
      );
    }
    existingMap = isPlainObject(nested) ? { ...nested } : {};
    if (isPlainObject(nested) && Object.values(nested).some((v) => !isPlainObject(v))) {
      nestedIsLegacyServer = true;
      existingMap = {};
    }
    for (const [k, v] of Object.entries(rootObj)) {
      const isLegacyServer =
        isPlainObject(v) &&
        ((v as Record<string, unknown>).type === "local" || (v as Record<string, unknown>).type === "remote");
      if (k !== nestedKey && (!reservedNames?.includes(k) || isLegacyServer)) {
        Object.defineProperty(legacyEntries, k, { value: v, enumerable: true, writable: true, configurable: true });
      }
    }
  } else {
    existingMap = { ...rootObj };
  }

  return {
    originalText: "",
    existingMap,
    jsonDoc,
    rootObj,
    legacyEntries,
    nestedIsLegacyServer,
  };
}

export function renderJsonMcpFile(
  input: McpRenderInput,
  rootKey: string,
  nestedKey: string | undefined,
  stringify: (value: unknown, space?: number) => string,
): string {
  let rootValue: Record<string, unknown> = input.existingMap;
  if (nestedKey) {
    rootValue = {};
    const put = (k: string, v: unknown) =>
      Object.defineProperty(rootValue, k, { value: v, enumerable: true, writable: true, configurable: true });
    for (const [k, v] of Object.entries(input.load.rootObj)) {
      if (k === nestedKey) put(k, input.existingMap);
      else if (!input.migrated.has(k)) put(k, v);
    }
    if (!Object.prototype.hasOwnProperty.call(rootValue, nestedKey)) {
      put(nestedKey, input.existingMap);
    }
  }
  const nextDoc = { ...input.load.jsonDoc, [rootKey]: rootValue };
  return `${stringify(nextDoc, 2)}\n`;
}

export function assertNoJsoncSibling(
  configPath: string,
  beforeKind: "file" | "absent",
  exists: (path: string) => boolean,
  optOut: string,
): void {
  if (!exists(`${configPath}c`)) return;
  throw new McpSyncError(
    `mcp-sync: ${configPath}c exists: JSONC files with comments are unsupported until a comment-preserving editor is added; refusing to ${beforeKind === "absent" ? "create a separate" : "modify"} ${configPath}; ${optOut}`,
  );
}

/** Re-export for callers typing update maps. */
export type { NativeMcpEntry };
