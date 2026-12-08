/**
 * Shared primitive (commands/agents) render helpers for AgentAdapter subclasses.
 */
import { BoundaryError } from "../errors.ts";

export function yamlFront(obj: Record<string, unknown>): string {
  return Object.keys(obj).length === 0 ? "" : `---\n${Bun.YAML.stringify(obj, null, 2).trimEnd()}\n---\n`;
}

function tomlString(v: string): string {
  return JSON.stringify(v).replace(/\u007f/g, "\\u007F");
}

const TOML_BARE_KEY = /^[A-Za-z0-9_-]+$/;

export function renderCodexTomlAgent(
  name: string,
  desc: string | undefined,
  body: string,
  extra: Record<string, unknown>,
): string {
  const lines = [
    `name = ${tomlString(name)}`,
    `description = ${tomlString(desc ?? "")}`,
    `developer_instructions = ${tomlString(body)}`,
  ];
  for (const [k, v] of Object.entries(extra).sort(([a], [b]) => a.localeCompare(b))) {
    const where = `agents/${name}.md: targets.codex.${k}`;
    if (["name", "description", "developer_instructions"].includes(k)) {
      throw new BoundaryError(`${where} is written by sync-agents itself`);
    }
    const key = TOML_BARE_KEY.test(k) ? k : tomlString(k);
    if (k.length === 0) throw new BoundaryError(`agents/${name}.md: targets.codex has an empty key`);
    if (typeof v === "string") lines.push(`${key} = ${tomlString(v)}`);
    else if (typeof v === "boolean") lines.push(`${key} = ${String(v)}`);
    else if (typeof v === "number" && Number.isSafeInteger(v)) lines.push(`${key} = ${String(v)}`);
    else if (typeof v === "number" && Number.isFinite(v)) {
      lines.push(`${key} = ${String(v).includes(".") || String(v).includes("e") ? String(v) : `${v}.0`}`);
    } else throw new BoundaryError(`${where} must be a string, a boolean, or a finite number within 64-bit range`);
  }
  const toml = `${lines.join("\n")}\n`;
  try {
    Bun.TOML.parse(toml);
  } catch (err) {
    throw new BoundaryError(
      `agents/${name}.md: the Codex TOML would not parse (${err instanceof Error ? err.message : String(err)})`,
    );
  }
  return toml;
}

export function targetExtra(
  front: Record<string, unknown>,
  agentId: string,
): Record<string, unknown> {
  const targets = front.targets;
  if (!targets || typeof targets !== "object" || Array.isArray(targets)) return {};
  const extra = (targets as Record<string, unknown>)[agentId];
  if (!extra || typeof extra !== "object" || Array.isArray(extra)) return {};
  return extra as Record<string, unknown>;
}
