/**
 * Shared test helpers: build AgentAdapter instances for compile / loadCanonicalServers.
 */
import { createInstalled } from "../src/agents/index.ts";
import { createHostPorts } from "../src/ports/host.ts";
import { FixedAgentPaths } from "../src/ports/agent-paths.ts";
import { NodeFileSystem } from "../src/ports/file-system.ts";
import { ALL_AGENTS, type AgentId } from "../src/types.ts";
import type { AgentAdapter } from "../src/agents/index.ts";

/** Adapters for every AgentId under a sandbox home (or the real home). */
export function testAgents(homeDir?: string): AgentAdapter[] {
  const host = createHostPorts(homeDir ? { homeDir } : undefined);
  return createInstalled(host.paths, host.fs, ALL_AGENTS);
}

export function testAgent(id: AgentId, homeDir?: string): AgentAdapter {
  const agent = testAgents(homeDir).find((a) => a.id === id);
  if (!agent) throw new Error(`testAgent: missing ${id}`);
  return agent;
}

/** Paths port with an absolute grok root override for sandboxed Grok tests. */
export function fixedGrokPaths(homeDir: string, grokRoot: string, configBase?: string): FixedAgentPaths {
  return new FixedAgentPaths({
    homeDir,
    configBase: configBase ?? `${homeDir}/.config`,
    roots: { grok: grokRoot },
  });
}

export { NodeFileSystem, createHostPorts, createInstalled };
