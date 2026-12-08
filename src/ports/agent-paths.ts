/**
 * Platform agent-root resolution. Owns default roots and optional `$GROK_HOME`.
 * Validate absolute roots at the boundary; core never reads `process.env` for these paths.
 */
import { homedir as osHomedir } from "node:os";
import { isAbsolute, join } from "node:path";
import type { AgentId } from "../types.ts";

/** Relative segment under the user home for agents that live there (Unix layout). */
export const UNIX_HOME_ROOT: Readonly<Record<Exclude<AgentId, "opencode" | "grok">, string>> = {
  antigravity: ".gemini",
  claude: ".claude",
  codex: ".codex",
  cursor: ".cursor",
};

export const UNIX_GROK_DEFAULT_REL = ".grok";
export const UNIX_OPENCODE_REL = "opencode";
export const UNIX_ANTIGRAVITY_CONFIG_REL = ".gemini/config";

export interface AgentPathsPort {
  homeDir(): string;
  /** XDG config base or OS equivalent (`~/.config` on Unix). */
  configBase(): string;
  /** Absolute root directory for the agent. */
  rootFor(agent: AgentId): string;
  /**
   * Antigravity's second layout root (`~/.gemini/config`). Same agent id; exposed so
   * AntigravityAgentAdapter can own both without a base-type layout array.
   */
  antigravityConfigRoot(): string;
}

function requireAbsolute(path: string, label: string): string {
  if (typeof path !== "string" || path.length === 0) {
    throw new Error(`${label}: path must be a non-empty string`);
  }
  if (!isAbsolute(path)) {
    throw new Error(`${label}: path must be absolute (got ${JSON.stringify(path)})`);
  }
  return path;
}

function resolveXdgConfigBase(home: string, xdgConfigHome: string | undefined): string {
  if (xdgConfigHome && isAbsolute(xdgConfigHome)) return xdgConfigHome;
  return join(home, ".config");
}

function resolveGrokRoot(home: string, grokHomeEnv: string | undefined): string {
  if (grokHomeEnv && isAbsolute(grokHomeEnv)) return grokHomeEnv;
  return join(home, UNIX_GROK_DEFAULT_REL);
}

type UnixPathsInit = {
  homeDir: string;
  /** Raw `$XDG_CONFIG_HOME` (may be unset or relative — relative is ignored). */
  xdgConfigHome?: string;
  /** Raw `$GROK_HOME` (may be unset or relative — relative is ignored). */
  grokHome?: string;
};

/** Shared Unix home layout (Darwin and Linux). */
export class UnixAgentPaths implements AgentPathsPort {
  private readonly home: string;
  private readonly config: string;
  private readonly grok: string;

  constructor(init: UnixPathsInit) {
    this.home = requireAbsolute(init.homeDir, "homeDir");
    this.config = requireAbsolute(resolveXdgConfigBase(this.home, init.xdgConfigHome), "configBase");
    this.grok = requireAbsolute(resolveGrokRoot(this.home, init.grokHome), "grokRoot");
  }

  homeDir(): string {
    return this.home;
  }

  configBase(): string {
    return this.config;
  }

  rootFor(agent: AgentId): string {
    switch (agent) {
      case "antigravity":
        return join(this.home, UNIX_HOME_ROOT.antigravity);
      case "claude":
        return join(this.home, UNIX_HOME_ROOT.claude);
      case "codex":
        return join(this.home, UNIX_HOME_ROOT.codex);
      case "cursor":
        return join(this.home, UNIX_HOME_ROOT.cursor);
      case "grok":
        return this.grok;
      case "opencode":
        return join(this.config, UNIX_OPENCODE_REL);
      default: {
        const _exhaustive: never = agent;
        return _exhaustive;
      }
    }
  }

  antigravityConfigRoot(): string {
    return join(this.home, UNIX_ANTIGRAVITY_CONFIG_REL);
  }
}

/** macOS: same home layout as other Unix agents. */
export class DarwinAgentPaths extends UnixAgentPaths {}

/** Linux: same home layout as other Unix agents. */
export class LinuxAgentPaths extends UnixAgentPaths {}

/**
 * Windows stub: uses the same relative names under `homeDir` until a full Win paths
 * adapter is required. `configBase` follows `%XDG_CONFIG_HOME%` or `homeDir/.config`.
 */
export class WindowsAgentPaths extends UnixAgentPaths {}

export type FixedAgentRoots = Partial<Record<AgentId, string>> & {
  antigravityConfig?: string;
};

/**
 * Test double: override individual agent roots while keeping a real home/config base.
 * Validate every provided root as absolute at construction.
 */
export class FixedAgentPaths implements AgentPathsPort {
  private readonly home: string;
  private readonly config: string;
  private readonly roots: Partial<Record<AgentId, string>>;
  private readonly antiConfig: string | undefined;

  constructor(init: {
    homeDir: string;
    configBase: string;
    roots?: FixedAgentRoots;
  }) {
    this.home = requireAbsolute(init.homeDir, "homeDir");
    this.config = requireAbsolute(init.configBase, "configBase");
    this.roots = {};
    const { antigravityConfig, ...agentRoots } = init.roots ?? {};
    for (const [id, path] of Object.entries(agentRoots) as [AgentId, string | undefined][]) {
      if (path !== undefined) this.roots[id] = requireAbsolute(path, `roots.${id}`);
    }
    this.antiConfig =
      antigravityConfig !== undefined
        ? requireAbsolute(antigravityConfig, "roots.antigravityConfig")
        : undefined;
  }

  homeDir(): string {
    return this.home;
  }

  configBase(): string {
    return this.config;
  }

  rootFor(agent: AgentId): string {
    const override = this.roots[agent];
    if (override) return override;
    // Fall back to Unix layout under the fixed home/config.
    return new UnixAgentPaths({ homeDir: this.home, xdgConfigHome: this.config }).rootFor(agent);
  }

  antigravityConfigRoot(): string {
    return this.antiConfig ?? join(this.home, UNIX_ANTIGRAVITY_CONFIG_REL);
  }
}

/** Pick a platform paths adapter from `process.platform` and edge env. */
export function platformAgentPaths(init: {
  homeDir?: string;
  xdgConfigHome?: string;
  grokHome?: string;
  platform?: NodeJS.Platform;
}): AgentPathsPort {
  const home = requireAbsolute(init.homeDir ?? osHomedir(), "homeDir");
  const args = {
    homeDir: home,
    xdgConfigHome: init.xdgConfigHome,
    grokHome: init.grokHome,
  };
  const platform = init.platform ?? process.platform;
  switch (platform) {
    case "darwin":
      return new DarwinAgentPaths(args);
    case "win32":
      return new WindowsAgentPaths(args);
    default:
      return new LinuxAgentPaths(args);
  }
}
