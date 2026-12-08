/**
 * Host edge: wire real Node I/O into ports. Core and AgentAdapters never import `node:fs`,
 * `node:os`, or read `process.env` for agent roots — they take ports constructed here
 * (or fakes in tests).
 */
import { SystemClock, type ClockPort } from "./clock.ts";
import { NodeFileSystem, type FileSystemPort } from "./file-system.ts";
import { HostJsonCodec, type JsonCodecPort } from "./json-codec.ts";
import {
  platformAgentPaths,
  type AgentPathsPort,
} from "./agent-paths.ts";
import { NodeRandom, type RandomPort } from "./random.ts";

export type HostPorts = {
  readonly fs: FileSystemPort;
  readonly paths: AgentPathsPort;
  readonly clock: ClockPort;
  readonly random: RandomPort;
  readonly json: JsonCodecPort;
};

/** Build production ports from CLI/edge inputs (HOME, XDG, GROK_HOME, platform). */
export function createHostPorts(init?: {
  homeDir?: string;
  xdgConfigHome?: string;
  /** Raw `$GROK_HOME` from the environment; may be unset. */
  grokHomeEnv?: string;
  platform?: NodeJS.Platform;
  fs?: FileSystemPort;
  paths?: AgentPathsPort;
  clock?: ClockPort;
  random?: RandomPort;
  json?: JsonCodecPort;
}): HostPorts {
  const fs = init?.fs ?? new NodeFileSystem();
  const paths =
    init?.paths ??
    platformAgentPaths({
      homeDir: init?.homeDir,
      xdgConfigHome: init?.xdgConfigHome,
      grokHome: init?.grokHomeEnv,
      platform: init?.platform,
    });
  return {
    fs,
    paths,
    clock: init?.clock ?? new SystemClock(),
    random: init?.random ?? new NodeRandom(),
    json: init?.json ?? new HostJsonCodec(),
  };
}
