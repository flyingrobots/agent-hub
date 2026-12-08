/**
 * One AgentAdapter subclass per agent. Paths come from constructor roots;
 * I/O from {@link FileSystemPort}. Behavior lives on the type (SSTS P3/P7).
 */
import { join, sep } from "node:path";
import { BoundaryError } from "../errors.ts";
import type { FileSystemPort } from "../ports/file-system.ts";
import type { AgentPathsPort } from "../ports/agent-paths.ts";
import { ALL_AGENTS, type AgentId, type McpServerSpec, type McpTransport } from "../types.ts";
import type {
  McpFileLoad,
  McpRenderInput,
  NativeMcpEntry,
  SupportedMcpTransports,
} from "./native-mcp.ts";

/** One rules/skills tree an agent syncs (Antigravity exposes two). */
export type AgentLinkRoot = {
  readonly root: string;
  readonly rulesRel: string | null;
  readonly skillsRel: string | null;
};

export type PrimitiveKind = "command" | "agent";

function assertAbsolute(path: string, label: string): string {
  if (!path || path.length === 0) throw new BoundaryError(`${label}: path must be non-empty`);
  const unix = path.startsWith("/");
  const win = /^[A-Za-z]:[\\/]/.test(path);
  if (!unix && !win) throw new BoundaryError(`${label}: path must be absolute (got ${JSON.stringify(path)})`);
  return path;
}

/**
 * Sync session scaffolding: agents register intended work; coordinator refuses on
 * conflict then commits. Cross-agent link ownership runs after path registration.
 */
export class SyncSession {
  readonly linkRootsByAgent = new Map<AgentId, readonly AgentLinkRoot[]>();
  readonly mcpAgents: AgentAdapter[] = [];
  readonly primitiveAgents: AgentAdapter[] = [];

  registerLinkRoots(agent: AgentId, roots: readonly AgentLinkRoot[]): void {
    this.linkRootsByAgent.set(agent, roots);
  }

  registerMcp(agent: AgentAdapter): void {
    this.mcpAgents.push(agent);
  }

  registerPrimitives(agent: AgentAdapter): void {
    this.primitiveAgents.push(agent);
  }
}

export abstract class AgentAdapter {
  readonly root: string;

  constructor(
    root: string,
    protected readonly fs: FileSystemPort,
  ) {
    this.root = assertAbsolute(root, this.constructor.name);
  }

  abstract readonly id: AgentId;
  abstract readonly label: string;

  /** Rules/skills layouts this agent owns. */
  abstract linkRoots(): readonly AgentLinkRoot[];

  /** Absolute MCP config path, or null when the agent has no MCP config. */
  abstract mcpConfigPath(): string | null;

  /**
   * Directory that must exist for MCP planning (may differ from {@link root},
   * e.g. Antigravity config root, Claude home for `.claude.json`).
   */
  abstract mcpInstallRoot(): string | null;

  abstract mcpDefaultMode(): number;
  abstract mcpSupportedTransports(): SupportedMcpTransports;
  /** JSON root key (`mcpServers` / `mcp`); unused for TOML. */
  abstract mcpRootKey(): string | undefined;
  /** Nested servers key (OpenCode `servers`); otherwise undefined. */
  abstract mcpNestedKey(): string | undefined;
  abstract mcpReservedNames(): readonly string[] | undefined;

  abstract compileMcp(
    transport: McpTransport,
    spec: McpServerSpec,
    serverName: string,
    sourceLabel: string,
  ): NativeMcpEntry;

  abstract normalizeMcpEntry(entry: unknown): NativeMcpEntry;

  legacyNormalizeMcpEntry(_entry: unknown): NativeMcpEntry | null {
    return null;
  }

  legacyMcpToCurrent(_entry: unknown): NativeMcpEntry | null {
    return null;
  }

  abstract managedMcpKeys(transport: McpTransport): string[];

  applyMcpExtra(
    transport: McpTransport,
    compiled: NativeMcpEntry,
    extra: Record<string, unknown> | undefined,
    sourceLabel: string,
  ): NativeMcpEntry {
    if (!extra || Object.keys(extra).length === 0) return compiled;
    const managed = new Set(this.managedMcpKeys(transport));
    for (const k of Object.keys(extra)) {
      if (managed.has(k)) {
        throw new BoundaryError(
          `${sourceLabel}: extra.${k} names a field sync-agents manages for ${this.id}; set it through the canonical spec instead`,
        );
      }
    }
    return { ...compiled, ...extra };
  }

  /**
   * Record a desired server change while planning. Default mutates `existingMap`
   * and queues `serverUpdates` (TOML rewrite + JSON ledger share the queue).
   */
  recordMcpServerChange(
    existingMap: Record<string, unknown>,
    serverUpdates: Map<string, NativeMcpEntry | null>,
    name: string,
    entry: NativeMcpEntry | null,
  ): void {
    if (entry === null) delete existingMap[name];
    else existingMap[name] = entry;
    serverUpdates.set(name, entry);
  }

  /** Refuse JSONC siblings / other write blockers. Default: no-op. */
  assertMcpConfigWritable(
    _configPath: string,
    _beforeKind: "file" | "absent",
    _optOut: string,
  ): void {}

  /** Load and decode the on-disk MCP file into a typed load result. */
  abstract loadMcpFile(configPath: string, optOut: string): McpFileLoad;

  /** Render the next MCP file contents after planning mutations. */
  abstract renderMcpFile(input: McpRenderInput, optOut: string): string;

  /** Opt-out hint for conflicts (path to agent-hub config). */
  mcpOptOutHint(configPath: string): string {
    return `to sync everything else and leave ${this.id}'s MCP config alone, add "disabledTargets": ["${this.id}:mcp"] to ${configPath}, or pass --targets naming what to sync (${this.id}:links keeps its rules and skill links)`;
  }

  /** Directory for hub commands, or null. */
  abstract commandsDir(): string | null;
  /** Directory for hub agents, or null. */
  abstract agentsDir(): string | null;

  /**
   * Destination path for a rendered primitive, or null when this agent does not
   * receive that kind.
   */
  abstract primitiveDestination(kind: PrimitiveKind, name: string): string | null;

  /**
   * Render a hub command/agent source into this agent's on-disk format.
   * Returns null when this agent does not receive that kind.
   */
  abstract renderPrimitive(
    kind: PrimitiveKind,
    name: string,
    front: Record<string, unknown>,
    body: string,
  ): string | null;

  /** Whether `targets.<id>` extras are allowed for this kind. */
  acceptsPrimitiveExtra(kind: PrimitiveKind): boolean {
    return true;
  }

  /** Exact-layout ownership for a link destination under this agent's roots. */
  ownsLinkDestination(dst: string): boolean {
    for (const layout of this.linkRoots()) {
      if (layout.rulesRel && dst === join(layout.root, layout.rulesRel)) return true;
      if (layout.skillsRel) {
        const skillsAbs = join(layout.root, layout.skillsRel);
        const name = dst.startsWith(`${skillsAbs}${sep}`) ? dst.slice(skillsAbs.length + 1) : "";
        if (name.length > 0 && !name.includes(sep)) return true;
      }
    }
    return false;
  }

  /** Project-mode relative MCP path under `.agents/`, or null. */
  projectMcpRel(): string | null {
    return null;
  }

  /** Render project-mode MCP body for compiled entries. */
  renderProjectMcp(_entries: Array<[string, NativeMcpEntry]>): string | null {
    return null;
  }

  /** Import round-trip must prove the TOML editor can write the compiled entry back. */
  roundTripRequiresTomlWriteback(): boolean {
    return false;
  }

  plan(session: SyncSession): void {
    this.planLinks(session);
    this.planMcp(session);
    this.planPrimitives(session);
  }

  protected planLinks(session: SyncSession): void {
    session.registerLinkRoots(this.id, this.linkRoots());
  }

  protected planMcp(session: SyncSession): void {
    if (this.mcpConfigPath()) session.registerMcp(this);
  }

  protected planPrimitives(session: SyncSession): void {
    if (this.commandsDir() || this.agentsDir()) session.registerPrimitives(this);
  }
}

/** True when root exists, is a directory, and is readable. */
export function isAgentRootInstalled(fs: FileSystemPort, root: string): boolean {
  if (!fs.exists(root)) return false;
  if (!fs.accessible(root, "read")) return false;
  try {
    return fs.stat(root, true).kind === "directory";
  } catch {
    return false;
  }
}

/** Presence check only — does not construct adapters. */
export function detectInstalled(paths: AgentPathsPort, fs: FileSystemPort): AgentId[] {
  const out: AgentId[] = [];
  for (const id of ALL_AGENTS) {
    if (isAgentRootInstalled(fs, paths.rootFor(id))) out.push(id);
  }
  return out;
}

export type AgentFactory = (paths: AgentPathsPort, fs: FileSystemPort) => AgentAdapter;

/** Construct adapters only for the given ids (already detected / scoped). */
export function createInstalled(
  paths: AgentPathsPort,
  fs: FileSystemPort,
  ids: readonly AgentId[],
  factories: Record<AgentId, AgentFactory>,
): AgentAdapter[] {
  return ids.map((id) => factories[id](paths, fs));
}
