/**
 * Pure MCP entry normalizers, managed-key rules, and env-ref validation used at compile time.
 */
import { ENV_NAME, exactEnvRef, hasEnvRef, validateSpecRefs } from "./env-refs.ts";
import { isPlainObject } from "./paths.ts";
import { normalizeCodexComparable } from "./toml-edit.ts";
import type { AgentId, McpServerSpec, McpTransport } from "./types.ts";

export function normalizeAntigravityComparable(entry: unknown): Record<string, unknown> {
  if (!isPlainObject(entry)) return {};
  const copy: Record<string, unknown> = { ...entry };
  if (typeof copy.url === "string" && copy.serverUrl === undefined) {
    copy.serverUrl = copy.url;
    delete copy.url;
  }
  copy.disabled = Boolean(copy.disabled);
  if (Array.isArray(copy.args) && copy.args.length === 0) delete copy.args;
  if (isPlainObject(copy.env) && Object.keys(copy.env).length === 0) delete copy.env;
  if (isPlainObject(copy.headers) && Object.keys(copy.headers).length === 0) delete copy.headers;
  return copy;
}

export function normalizeClaudeComparable(entry: unknown): Record<string, unknown> {
  if (!isPlainObject(entry)) return {};
  const copy: Record<string, unknown> = { ...entry };
  if (copy.command && !copy.type) copy.type = "stdio";
  if (copy.type === "stdio" && copy.args === undefined) copy.args = [];
  if (isPlainObject(copy.env) && Object.keys(copy.env).length === 0) delete copy.env;
  if (isPlainObject(copy.headers) && Object.keys(copy.headers).length === 0) delete copy.headers;
  return copy;
}

export function normalizeCursorComparable(entry: unknown): Record<string, unknown> {
  if (!isPlainObject(entry)) return {};
  const copy: Record<string, unknown> = { ...entry };
  if (copy.command && !copy.type) copy.type = "stdio";
  if (Array.isArray(copy.args) && copy.args.length === 0) delete copy.args;
  if (isPlainObject(copy.env) && Object.keys(copy.env).length === 0) delete copy.env;
  if (isPlainObject(copy.headers) && Object.keys(copy.headers).length === 0) delete copy.headers;
  return copy;
}

/** Comparable form for Grok Build `[mcp_servers.*]` entries (TOML; `${VAR}` expansion). */
export function normalizeGrokComparable(entry: unknown): Record<string, unknown> {
  if (!isPlainObject(entry)) return {};
  const copy: Record<string, unknown> = { ...entry };
  if (copy.command && copy.type === "stdio") delete copy.type;
  if (Array.isArray(copy.args) && copy.args.length === 0) delete copy.args;
  if (isPlainObject(copy.env) && Object.keys(copy.env).length === 0) delete copy.env;
  if (isPlainObject(copy.headers) && Object.keys(copy.headers).length === 0) delete copy.headers;
  if (copy.enabled === true) delete copy.enabled;
  return copy;
}

/**
 * The comparable form of an entry in OpenCode's current mcp.servers layout. `enabled` is not a
 * key of that layout, so it is kept: an entry carrying it differs from what agent-hub writes.
 */
export function normalizeOpenCodeComparable(entry: unknown): Record<string, unknown> {
  if (!isPlainObject(entry)) return {};
  const copy: Record<string, unknown> = { ...entry };
  if (copy.disabled === false) delete copy.disabled;
  if (isPlainObject(copy.environment) && Object.keys(copy.environment).length === 0) {
    delete copy.environment;
  }
  if (isPlainObject(copy.headers) && Object.keys(copy.headers).length === 0) {
    delete copy.headers;
  }
  return copy;
}

/** A previous-layout OpenCode entry in the current shape: `enabled` becomes `disabled`. */
export function legacyOpenCodeToCurrent(entry: unknown): Record<string, unknown> {
  if (!isPlainObject(entry)) return {};
  const copy: Record<string, unknown> = { ...entry };
  if (copy.enabled === false) copy.disabled = true;
  delete copy.enabled;
  if (copy.disabled === false) delete copy.disabled;
  if (isPlainObject(copy.environment) && Object.keys(copy.environment).length === 0) {
    delete copy.environment;
  }
  if (isPlainObject(copy.headers) && Object.keys(copy.headers).length === 0) {
    delete copy.headers;
  }
  return copy;
}

/** The comparable form agent-hub used for OpenCode entries before the mcp.servers layout. */
export function normalizeLegacyOpenCodeComparable(entry: unknown): Record<string, unknown> {
  if (!isPlainObject(entry)) return {};
  const copy: Record<string, unknown> = { ...entry };
  if (copy.enabled === undefined) copy.enabled = true;
  if (isPlainObject(copy.environment) && Object.keys(copy.environment).length === 0) {
    delete copy.environment;
  }
  if (isPlainObject(copy.headers) && Object.keys(copy.headers).length === 0) {
    delete copy.headers;
  }
  return copy;
}

/** Validate every ${env:...} reference, naming the server and source on failure. */
export function checkRefs(spec: McpServerSpec, serverName: string, sourceLabel: string): void {
  try {
    validateSpecRefs(spec);
  } catch (err) {
    throw new Error(`${sourceLabel}: MCP "${serverName}": ${err instanceof Error ? err.message : String(err)}`);
  }
}

/**
 * Codex has no interpolation; it reads variables only through dedicated keys. Compile the exact
 * forms it can express and refuse every other reference:
 * - env K = "${env:K}"            -> env_vars = ["K"] (forwarded from the agent's environment)
 * - Authorization = "Bearer ${env:X}" -> bearer_token_env_var = "X"
 * - header H = "${env:X}"         -> env_http_headers.H = "X"
 */
export function compileCodexRefs(
  out: Record<string, unknown>,
  spec: McpServerSpec,
  serverName: string,
  sourceLabel: string,
): void {
  const refuse = (field: string, why: string) => {
    throw new Error(
      `${sourceLabel}: Codex cannot express the \${env:...} reference in ${field} of MCP "${serverName}" (${why}); use a literal, or set overrides.codex.disabled = true`,
    );
  };
  // Only the fields this transport writes: a field Codex never receives cannot mislead it.
  const stdio = out.command !== undefined;
  if (stdio && typeof spec.command === "string" && hasEnvRef(spec.command)) refuse("command", "Codex expands no variables in command");
  if (stdio) {
    (spec.args ?? []).forEach((a, i) => {
      if (hasEnvRef(a)) refuse(`args[${i}]`, "Codex expands no variables in args");
    });
  }
  if (!stdio && typeof spec.url === "string" && hasEnvRef(spec.url)) refuse("url", "Codex expands no variables in url");
  if (out.env && typeof out.env === "object") {
    const env = { ...(out.env as Record<string, string>) };
    const forwarded: string[] = [];
    for (const [k, v] of Object.entries(env)) {
      if (!hasEnvRef(v)) continue;
      if (exactEnvRef(v) !== k) {
        refuse(
          `env.${k}`,
          ENV_NAME.test(k)
            ? `only env ${k} = "\${env:${k}}", forwarding the same name, is supported`
            : `Codex forwards a variable only under its own name, and "${k}" is not a valid variable name`,
        );
      }
      forwarded.push(k);
      delete env[k];
    }
    if (forwarded.length > 0) {
      if (Object.keys(env).length > 0) out.env = env;
      else delete out.env;
      out.env_vars = forwarded.sort();
    }
  }
  if (out.http_headers && typeof out.http_headers === "object") {
    const headers = { ...(out.http_headers as Record<string, string>) };
    const fromEnv: Record<string, string> = {};
    // Header names are case-insensitive: two spellings of one header cannot both be compiled.
    const lower = Object.keys(headers).map((h) => h.toLowerCase());
    for (const dup of new Set(lower.filter((h, i) => lower.indexOf(h) !== i))) {
      // Authorization is compiled specially, so any second spelling of it is refused; another
      // header only when one of its spellings carries a reference.
      if (dup === "authorization" || Object.entries(headers).some(([h, v]) => h.toLowerCase() === dup && hasEnvRef(v))) {
        refuse(`headers.${dup}`, "the header is set twice under different capitalizations");
      }
    }
    for (const [h, v] of Object.entries(headers)) {
      if (!hasEnvRef(v)) continue;
      const bearer = /^Bearer (\$\{env:[A-Z_][A-Z0-9_]*\})$/.exec(v);
      if (h.toLowerCase() === "authorization" && bearer) {
        out.bearer_token_env_var = exactEnvRef(bearer[1]!);
      } else if (exactEnvRef(v) !== null) {
        fromEnv[h] = exactEnvRef(v)!;
      } else {
        refuse(`headers.${h}`, 'only "Bearer \${env:X}" for Authorization, or a whole-value "\${env:X}", is supported');
      }
      delete headers[h];
    }
    if (Object.keys(fromEnv).length > 0) out.env_http_headers = fromEnv;
    if (Object.keys(headers).length > 0) out.http_headers = headers;
    else delete out.http_headers;
  }
}

/** Native keys each adapter's compile owns, by transport family: `extra` may not set these. */
const MANAGED_KEYS: Record<AgentId, { stdio: string[]; remote: string[] }> = {
  antigravity: { stdio: ["command", "args", "env", "disabled"], remote: ["serverUrl", "headers", "disabled"] },
  claude: { stdio: ["type", "command", "args", "env"], remote: ["type", "url", "headers"] },
  codex: {
    stdio: ["command", "args", "env", "env_vars"],
    remote: ["url", "http_headers", "bearer_token_env_var", "env_http_headers"],
  },
  cursor: { stdio: ["type", "command", "args", "env"], remote: ["url", "headers"] },
  grok: { stdio: ["command", "args", "env"], remote: ["type", "url", "headers"] },
  opencode: { stdio: ["type", "command", "environment"], remote: ["type", "url", "headers"] },
};

export function managedKeys(agent: AgentId, transport: McpTransport): string[] {
  return MANAGED_KEYS[agent][transport === "stdio" ? "stdio" : "remote"];
}

/** Add one agent's `extra` native fields to its compiled entry, refusing fields compile owns. */
export function applyExtra(
  agent: AgentId,
  transport: McpTransport,
  compiled: Record<string, unknown>,
  extra: Record<string, unknown> | undefined,
  sourceLabel: string,
): Record<string, unknown> {
  if (!extra || Object.keys(extra).length === 0) return compiled;
  const managed = new Set(managedKeys(agent, transport));
  for (const k of Object.keys(extra)) {
    if (managed.has(k)) {
      throw new Error(
        `${sourceLabel}: extra.${k} names a field sync-agents manages for ${agent}; set it through the canonical spec instead`,
      );
    }
  }
  return { ...compiled, ...extra };
}