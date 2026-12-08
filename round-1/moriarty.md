# Moriarty — BS-agent-hub-99-r1

Under what conditions does the shared adapter contract for `grok` fail?

**Case:** BS-agent-hub-99-r1 · **Phase:** initial_inquiry · **plain:** false  
**Subject:** `$HOME/git/agent-hub-wt-grok` @ `cdfafa1586e502ca76ab41731cc2d02f17e42e7b`  
**Write dir:** `round-1/evidence/moriarty/`  
**Probes:** `$TMPDIR/…`  
**Sibling testimony:** not read (Holmes, Watson withheld)

---

## Execution and isolation basis

| Control | Actual |
| --- | --- |
| Subject mutations | none (read-only git worktree; probes used temp homes under `$TMPDIR`) |
| Network for probes | none used |
| Credentials | none touched |
| Isolation | scratch + `mkdtemp` sandboxes; subject import of modules only |
| Baseline oracle | `bun test test/grok-target.test.ts` → 7 pass / 0 fail (artifact `artifacts/M-A-0-baseline-test.txt`) |

**Read (this case):** packet + role/core/records (via packet); subject `src/{adapters,cli,import,import-cli,links,mcp,primitives,types,project,toml-edit,env-refs,machine-rules}.ts`, `test/grok-target.test.ts`, `test/import.test.ts` (grok switch excerpt), `CHANGELOG.md`, `docs/topics/{sync,mcp,primitives,import}/**` (targeted), `skills/agent-hub/SKILL.md` (Grok mentions).  
**Already knew:** Baker Street record vocabulary from the packet; no prior findings on this head.  
**Could not inspect:** live Grok Build binary behaviour; Holmes/Watson evidence (forbidden).

---

## Executive finding

I granted the PR its strongest reading: a first-class sync target with presence gate, `${env:NAME}`→`${NAME}`, surgical TOML, SSE, primitives, and machine-rules retarget under `$GROK_HOME`. That hinge largely held under `runSync` and the maintained `grok-target` suite. The one hinge that failed is narrower and slightly off-stage: `import-cli` threads `ImportOptions.grokHome` into native reads, then calls `runSync` for `--adopt` **without** `SyncOptions.grokHome`, so a programmatic custom home (env unset) adopts into `~/.grok` instead. CLI operators who only set `$GROK_HOME` survive; the API field does not.

---

## Attempts

### M-A-0 — Baseline suite
- **Hypothesis:** Maintained grok contract tests fail at sealed head.
- **Attacked contract:** acceptance “Bun tests cover the contract”.
- **Method:** `cd` subject; `bun test test/grok-target.test.ts`.
- **Oracle:** all tests pass.
- **Outcome:** NOT_REPRODUCED (suite green: 7 pass).
- **Artifacts:** `artifacts/M-A-0-baseline-test.txt`

### M-A-1 — Presence / absolute GROK_HOME vs default `~/.grok`
- **Hypothesis:** Absolute `SyncOptions.grokHome` still writes under `~/.grok` (wrong vs OpenCode-style alternate root).
- **Method:** sandbox with custom root + pre-seeded `~/.grok`; `runSync` targets `grok`.
- **Oracle:** rules/skills only under custom; default toml untouched.
- **Outcome:** NOT_REPRODUCED (`rules@custom=true`, `rules@~/.grok=false`, default toml `model = "untouched"`).
- **Artifacts:** `artifacts/M-A-probes.run.txt` (M-A-1 line)

### M-A-2 — `${env:NAME}` leak into Grok TOML compile
- **Hypothesis:** Compile leaves `${env:NAME}` literal for Grok.
- **Method:** unit call `MCP_ADAPTER_BY_ID.grok.compile` for stdio/http/sse.
- **Oracle:** no `${env:` substring; values are `${NAME}`.
- **Outcome:** NOT_REPRODUCED.
- **Artifacts:** probes run log M-A-2

### M-A-3 — Surgical TOML corrupts non-`mcp_servers` tables
- **Hypothesis:** Sync rewrite drops comments / `[models]` arrays / sibling tables.
- **Method:** config with leading comment, `[models]` + aliases array, `[features]`; sync `grok:mcp`.
- **Oracle:** comment and non-mcp tables preserved; server written with `${TOKEN}`.
- **Outcome:** NOT_REPRODUCED (`hasLeadingComment=true`, models+features intact).
- **Artifacts:** probes run log M-A-3; also M-A-11 `rewriteCodexToml` unit check

### M-A-4 — SSE refused or mishandled for grok
- **Hypothesis:** Grok refuses SSE like Codex.
- **Method:** compile sse on grok vs codex.
- **Oracle:** grok returns `{type:"sse",...}`; Codex throws.
- **Outcome:** NOT_REPRODUCED (`grokSseRefused=false`, `codexSseRefused=true`).

### M-A-5 — Relative `GROK_HOME` / resolve parity with XDG
- **Hypothesis:** Relative `GROK_HOME` accepted unlike XDG absolute-only rule (or inconsistently).
- **Method:** `resolveGrokHome(home, "relative/grok")` vs absolute.
- **Oracle:** relative ignored → `~/.grok`; absolute kept (same rule as `xdgConfigBase`).
- **Outcome:** NOT_REPRODUCED (intentional absolute-only; matches XDG pattern).

### M-A-5b — Machine instructions not retargeted under custom GROK_HOME
- **Hypothesis:** Generated rules link fails when root is not `~/.grok`.
- **Method:** machine file + `SyncOptions.grokHome` custom; sync `grok:links`.
- **Oracle:** rules symlink → generated state file containing machine text; no default-home rules.
- **Outcome:** NOT_REPRODUCED.
- **Artifacts:** `artifacts/M-A-extra.run.txt`

### M-A-6 — Project mode accidentally includes grok
- **Hypothesis:** Project lock paths accept `.grok/...`.
- **Method:** `validateLockEntryPath` for `.grok/config.toml`, `config.toml`, `.grok/rules/AGENTS.md`.
- **Oracle:** each rejected as not a project file.
- **Outcome:** NOT_REPRODUCED. (Source also: `PROJECT_MCP_AGENTS` omits grok; SKILL.md discloses Antigravity and Grok not written in project mode.)

### M-A-7 — Primitives wrong format or wrong paths
- **Hypothesis:** Commands/agents miss `argument-hint` or land under `~/.grok` despite custom home.
- **Method:** hub command with argument-hint; sync under custom `grokHome`.
- **Oracle:** Markdown at `$GROK_HOME/commands/x.md` with hint + body; default home untouched.
- **Outcome:** NOT_REPRODUCED.

### M-A-8 — Import decompile claims grok wrongly / silent ALL_AGENTS hole
- **Hypothesis:** Missing `case "grok"` breaks exhaustiveness, or decompile round-trip fails silently.
- **Method:** `decompileEntry("grok", native ${VAR} entry)` + `roundTripDiff`; inspect `import.test.ts` generator switch.
- **Oracle:** lossless round-trip; switch has `grok` arm (property suite still lists five agents by design).
- **Outcome:** NOT_REPRODUCED for silent hole / wrong claim of productization in code path. CHANGELOG discloses import/pull not first-class. Doc line “all five adapters” is stale relative to six AgentIds — not raised as product defect under import exclusion.

### M-A-9 — Callers omit `grokHome` so adopt lands under `~/.grok`
- **Hypothesis:** Signature-changed helpers / import adopt path omit `SyncOptions.grokHome` when `ImportOptions.grokHome` is set and `GROK_HOME` env is unset.
- **Method:** `runImport({ grokHome: custom, apply:true, adopt:true, only:"mcp", from:"grok" })` with `delete process.env.GROK_HOME`; seed both custom and `~/.grok`.
- **Oracle (expected correct):** adopt writes rules/MCP under **custom** only.
- **Observed:** hub import succeeded; **`~/.grok` gained `rules/AGENTS.md` and `[mcp_servers.probe]`**; custom gained neither rules link nor adopt rewrite. Control M-A-9b with `GROK_HOME=custom` adopts correctly. Control M-A-9c shows plain `runSync({ grokHome: custom })` without env is correct.
- **Root cause (SOURCE):** `adoptAfter` and skill `runSync` calls in `import-cli.ts` pass `xdgConfigHome` / `xdgStateHome` but **omit `grokHome`**, while `runImport`/`runPull` resolve `opts.grokHome` for native reads. `runSync` only sees env/`options.grokHome`.
- **Outcome:** CONFIRMED_FINDING → **M-F-1**
- **Artifacts:** `artifacts/M-A-probes.run.txt` (M-A-9, M-A-9b); source `repo:src/import-cli.ts` adoptAfter

### M-A-10 — Relative `grokHome` divergence between link root and MCP rootDir
- **Hypothesis:** If a relative path bypasses `resolveGrokHome`, links and MCP disagree.
- **Method:** `linkTargetRoot(..., "not-absolute")` vs `MCP_ADAPTER_BY_ID.grok.rootDir(..., "not-absolute")`.
- **Oracle:** equal roots.
- **Observed:** `linkRoot=not-absolute`, `mcpRoot=<home>/.grok`, `diverge=true`.
- **Limits:** `runSync` always calls `resolveGrokHome` first, so relative SyncOptions values are uniformly ignored. Direct `planLinkSync`/`planMcpSync` callers could diverge.
- **Outcome:** INCONCLUSIVE as product defect for CLI/`runSync`; retained as library footgun note (no M-F). Prefer FOLLOW_UP hygiene if anything.

### M-A-11 — TOML rewriter unit (non-mcp preservation)
- **Outcome:** NOT_REPRODUCED (comment + models kept; servers updated). Supports M-A-3.

---

## Findings

### M-F-1 — `import-cli` adopt/`runSync` omits `grokHome`

| Field | Value |
| --- | --- |
| Related claims/contracts | Shared GROK_HOME threading; ImportOptions.grokHome; CHANGELOG “reading an installed `$GROK_HOME` when present”; attack vector (9) |
| Status | CONFIRMED |
| Basis | EXECUTED (M-A-9) + SOURCE (`import-cli.ts` adoptAfter / skill runSync) |
| Evidence | `artifacts/M-A-probes.run.txt` M-A-9/M-A-9b; `repo:src/import-cli.ts` (~L151–159, L361, L382, L493) @ `cdfafa1586e502ca76ab41731cc2d02f17e42e7b`; contrast `repo:src/cli.ts` L412 resolve + pass-through |
| Impact | **Trigger:** caller sets `ImportOptions.grokHome` to an absolute custom root and does **not** export matching `GROK_HOME`. **Affected:** adopt / post-import sync targeting Grok. **Consequence:** hub may import from the custom root, then **mutate `~/.grok`** (rules + MCP) while the custom root is left unadopted. |
| Severity | MODERATE — wrong-tree mutation under a documented option; not CRITICAL because the public CLI has no `--grok-home` flag and env-based `$GROK_HOME` re-enters via `runSync` (M-A-9b). |
| Prevalence | Low for CLI operators; certain for programmatic `runImport`/`runPull` with `grokHome` only. |
| Origin | INTRODUCED (this PR adds `grokHome` to ImportOptions and read paths, incomplete on adopt). |
| Intentionality | UNKNOWN (likely omission; xdg fields are threaded). |
| Disclosure | UNDISCLOSED to maintainers/PR audience as a known limit (CHANGELOG softens import productization but does not warn about adopt path skew). |
| Disposition | FOLLOW_UP — import/pull Grok productization is excluded from this PR’s acceptance bar and CHANGELOG; still a real incomplete threading defect. Adverse consequence exists, but scoped decision “ready to undraft sync target” is not forced by this alone under the recorded exclusions. Front office may elevate if they treat ImportOptions completeness as in-scope. |
| Decision relevance | Does **not** by itself falsify the sync-agents **target** acceptance criteria (links/MCP/primitives/`runSync`). Relevant if undraft is read as “all grokHome surfaces coherent.” |
| Next check | One-line thread `grokHome: opts.grokHome` (resolved) into every `runSync` from import-cli; add regression mirroring M-A-9. |

---

## Faulty-probe corrections

None. M-A-10 is labeled INCONCLUSIVE for product impact, not retracted as a bad probe.

---

## Limits and untried vectors

- No mutant/`run_mutant.py` fair-copy trial (budget: existing suite + scratch probes sufficient for ranked vectors).
- Did not exercise `sync-agents` wrapper binary vs in-process `runSync`/`runImport`.
- Did not fuzz full TOML grammar (multiline strings inside non-mcp tables, array-of-tables outside mcp).
- Did not verify Grok Build’s runtime expansion of `${VAR}` / `${VAR:-default}` against a real Grok binary.
- Vault `${vault:...}` → Grok compile path not separately attacked (mapSpecRefs only rewrites `${env:...}`).
- Stateful coverage matrix N/A: packet focused on adapter contract; no polling/recovery decision surface newly owned by this role beyond presence skip.

---

## Unexamined contracts (brief)

- Exact Grok Build native schema for optional MCP keys beyond compile’s managed set.
- Whether Grok’s project-local `.grok/config.toml` (excluded) could collide with home sync if users create both.
- Import property suite still titled “five adapters” while `AgentId` has six — documentation drift under excluded import productization.
