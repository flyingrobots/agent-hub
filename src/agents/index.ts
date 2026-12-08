/**
 * AgentAdapter public surface: detect → createInstalled → subclass methods.
 */
import type { FileSystemPort } from "../ports/file-system.ts";
import type { AgentPathsPort } from "../ports/agent-paths.ts";
import type { AgentId } from "../types.ts";
import { AntigravityAgentAdapter } from "./antigravity.ts";
import {
  createInstalled as createInstalledWithFactories,
  detectInstalled,
  isAgentRootInstalled,
  SyncSession,
  type AgentAdapter,
  type AgentFactory,
  type AgentLinkRoot,
  type PrimitiveKind,
} from "./base.ts";
import { ClaudeAgentAdapter } from "./claude.ts";
import { CodexAgentAdapter } from "./codex.ts";
import { CursorAgentAdapter } from "./cursor.ts";
import { GrokAgentAdapter } from "./grok.ts";
import { OpenCodeAgentAdapter } from "./opencode.ts";

export type { AgentAdapter, AgentFactory, AgentLinkRoot, PrimitiveKind };
export {
  detectInstalled,
  isAgentRootInstalled,
  SyncSession,
  AntigravityAgentAdapter,
  ClaudeAgentAdapter,
  CodexAgentAdapter,
  CursorAgentAdapter,
  GrokAgentAdapter,
  OpenCodeAgentAdapter,
};

const FACTORIES: Record<AgentId, AgentFactory> = {
  antigravity: (paths, fs) =>
    new AntigravityAgentAdapter(paths.rootFor("antigravity"), paths.antigravityConfigRoot(), fs),
  claude: (paths, fs) => new ClaudeAgentAdapter(paths.rootFor("claude"), paths.homeDir(), fs),
  codex: (paths, fs) => new CodexAgentAdapter(paths.rootFor("codex"), fs),
  cursor: (paths, fs) => new CursorAgentAdapter(paths.rootFor("cursor"), fs),
  grok: (paths, fs) => new GrokAgentAdapter(paths.rootFor("grok"), fs),
  opencode: (paths, fs) => new OpenCodeAgentAdapter(paths.rootFor("opencode"), fs),
};

/** Construct adapters only for the given ids (already detected / scoped). */
export function createInstalled(
  paths: AgentPathsPort,
  fs: FileSystemPort,
  ids: readonly AgentId[],
): AgentAdapter[] {
  return createInstalledWithFactories(paths, fs, ids, FACTORIES);
}

/** Look up one installed adapter by id. */
export function agentFromInstalled(
  agents: readonly AgentAdapter[],
  id: AgentId,
): AgentAdapter | null {
  return agents.find((a) => a.id === id) ?? null;
}
