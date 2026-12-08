/**
 * Apply one planned MCP target write (journaled).
 */
import { dirname } from "node:path";
import type { AgentAdapter } from "./agents/index.ts";
import {
  atomicWriteDurable,
  captureFileSnapshot,
  predictNewEntryOwner,
  sha256Hex,
  snapshotsEqual,
} from "./paths.ts";
import { SystemClock } from "./ports/clock.ts";
import { NodeRandom, randomHex } from "./ports/random.ts";
import {
  applyStateDelta,
  clearJournal,
  saveOwnershipState,
  writeJournal,
} from "./state.ts";
import type {
  ApplyHooks,
  OwnershipStateV2,
  PendingJournalRecord,
  StateDelta,
  TargetSnapshot,
} from "./types.ts";
import type { PlannedMcpTarget } from "./mcp-types.ts";

export function applyMcpTarget(
  plan: PlannedMcpTarget,
  canonicalHubPath: string,
  state: OwnershipStateV2,
  statePath: string,
  journalPath: string,
  flags: { adopt: boolean; force: boolean; forceSkill: boolean },
  hooks?: ApplyHooks,
): OwnershipStateV2 {
  if (!plan.targetMutation && !plan.ledgerMutation) {
    return state;
  }

  const stateDelta: StateDelta = plan.ledgerMutation
    ? {
        kind: "mcp-target",
        agent: plan.agent,
        nextAgentMcp: plan.nextAgentMcp,
        resolvedLegacyV1: plan.nextResolvedLegacyV1,
      }
    : { kind: "none" };

  // Direct state-commit path for ledger-only operations (no target-write journal).
  if (!plan.targetMutation && plan.ledgerMutation) {
    const live = captureFileSnapshot(plan.configPath);
    if (!snapshotsEqual(live, plan.beforeSnapshot)) {
      throw new Error(
        `stale snapshot: ${plan.configPath} changed after planning; refusing ledger-only update`,
      );
    }
    hooks?.beforeLedgerOnlyCommit?.(`mcp-ledger ${plan.agent}`);
    const nextState = applyStateDelta(state, stateDelta);
    saveOwnershipState(statePath, nextState);
    return nextState;
  }

  const rendered = plan.renderedContent!;
  const owner =
    plan.beforeSnapshot.kind === "file"
      ? { uid: plan.beforeSnapshot.uid, gid: plan.beforeSnapshot.gid }
      : predictNewEntryOwner(dirname(plan.configPath));

  const afterSnapshot: TargetSnapshot = {
    kind: "file",
    sha256: sha256Hex(Buffer.from(rendered, "utf8")),
    mode: plan.targetMode & 0o7777,
    uid: owner.uid,
    gid: owner.gid,
  };

  const clock = new SystemClock();
  const random = new NodeRandom();
  const opId = `mcp-${plan.agent}-${clock.nowMs()}-${randomHex(random, 4)}`;
  const journal: PendingJournalRecord = {
    version: 1,
    opId,
    hubPath: canonicalHubPath,
    expectedStateGeneration: state.generation,
    targetStateGeneration: plan.ledgerMutation ? state.generation + 1 : state.generation,
    kind: "mcp-write",
    authorization: {
      flags,
      basis: plan.basis,
      reason: plan.summaryReason,
    },
    destination: plan.configPath,
    before: plan.beforeSnapshot,
    after: afterSnapshot,
    stateDelta,
  };

  writeJournal(journalPath, journal);
  hooks?.beforeTargetMutate?.(journal);

  const live = captureFileSnapshot(plan.configPath);
  if (!snapshotsEqual(live, plan.beforeSnapshot)) {
    clearJournal(journalPath);
    throw new Error(
      `stale snapshot: ${plan.configPath} changed after planning (contents, permissions, or ownership drifted); preserving newer file`,
    );
  }

  atomicWriteDurable(plan.configPath, rendered, plan.targetMode, plan.targetMode);
  hooks?.afterTargetMutate?.(journal);

  let nextState = state;
  if (plan.ledgerMutation) {
    nextState = applyStateDelta(state, stateDelta);
    saveOwnershipState(statePath, nextState);
    hooks?.afterStateCommit?.(journal);
  }

  clearJournal(journalPath);
  return nextState;
}
