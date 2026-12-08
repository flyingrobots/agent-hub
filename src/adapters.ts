/**
 * Shared path helpers retained for CLI edge callers.
 * Agent-specific behavior lives on {@link AgentAdapter} subclasses under `./agents/`.
 */
import { isAbsolute, join } from "node:path";

/**
 * The XDG config base: `$XDG_CONFIG_HOME` when it is an absolute path, else `~/.config`.
 * A relative value is ignored, as the XDG Base Directory spec requires.
 */
export function xdgConfigBase(homeDir: string, xdgConfigHome?: string): string {
  if (xdgConfigHome && isAbsolute(xdgConfigHome)) return xdgConfigHome;
  return join(homeDir, ".config");
}

export {
  applyExtra,
  managedKeys,
  normalizeAntigravityComparable,
  normalizeClaudeComparable,
  normalizeCursorComparable,
  normalizeGrokComparable,
  normalizeOpenCodeComparable,
  legacyOpenCodeToCurrent,
  normalizeLegacyOpenCodeComparable,
} from "./mcp-normalize.ts";
