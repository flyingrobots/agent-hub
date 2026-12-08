/**
 * Compatibility re-exports. Prefer importing from `./agents/index.ts`.
 */
export {
  AntigravityAgentAdapter,
  ClaudeAgentAdapter,
  CodexAgentAdapter,
  CursorAgentAdapter,
  GrokAgentAdapter,
  OpenCodeAgentAdapter,
  SyncSession,
  agentFromInstalled,
  createInstalled,
  detectInstalled,
  isAgentRootInstalled,
  type AgentAdapter,
  type AgentFactory,
  type AgentLinkRoot,
  type PrimitiveKind,
} from "./agents/index.ts";
