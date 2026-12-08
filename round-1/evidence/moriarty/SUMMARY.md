# Moriarty summary — BS-agent-hub-99-r1

**Head:** `cdfafa1586e502ca76ab41731cc2d02f17e42e7b` · **Subject:** agent-hub-wt-grok · **Role:** Moriarty (falsification)

## TL;DR

**Confirmed:** M-F-1 — `import-cli`’s adopt/`runSync` calls omit `SyncOptions.grokHome`, so programmatic `ImportOptions.grokHome` without `$GROK_HOME` adopts into `~/.grok` (wrong tree). CLI+env path is fine; plain `runSync({ grokHome })` is fine.

**Failed attacks (held):** absolute GROK_HOME presence gate; `${env:NAME}`→`${NAME}` (stdio/http/sse); surgical TOML non-mcp preservation; SSE supported; relative GROK_HOME ignored like XDG; machine-rules retarget under custom home; primitives Markdown paths; project mode excludes grok; import decompile round-trip / no silent ALL_AGENTS hole. Baseline `bun test test/grok-target.test.ts`: 7/7 pass.

## Records returned

- Full testimony: `MORIARTY.md`
- Attempts: M-A-0 … M-A-11
- Findings: M-F-1 (CONFIRMED, MODERATE, FOLLOW_UP)
- Artifacts: `artifacts/` + scratch probes under `$TMPDIR/…`

## Limits

No sibling recall; no Grok binary runtime check; import productization excluded from acceptance — M-F-1 still real for API threading.
