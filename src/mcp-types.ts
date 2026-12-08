/**
 * Shared MCP planner/apply types.
 */
import type {
  AgentId,
  ManagedMcpRecord,
  OwnershipBasis,
  PlannedOp,
  TargetSnapshot,
} from "./types.ts";

export type PlannedMcpTarget = {
  agent: AgentId;
  rootDir: string;
  configPath: string;
  ops: PlannedOp[];
  targetMutation: boolean;
  ledgerMutation: boolean;
  beforeSnapshot: TargetSnapshot;
  renderedContent?: string;
  targetMode: number;
  nextAgentMcp: Record<string, ManagedMcpRecord>;
  nextResolvedLegacyV1: string[];
  basis: OwnershipBasis | "managed";
  summaryReason: string;
};
