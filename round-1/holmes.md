# Holmes — BS-agent-hub-99-r1

The count of the adapter is correct. Whether import has been asked to keep quiet is another matter.

## Reading / execution basis

- **Role packet:** `$TMPDIR/…` (embeds core, records claims/findings, holmes brief, case header).
- **Also read:** `roles/holmes.md`, `references/core.md`, claims/findings of `references/records.md` (paths under `~/.claude/skills/baker-street/`).
- **Subject:** worktree `~/git/agent-hub-wt-grok`, `HEAD` = `cdfafa1586e502ca76ab41731cc2d02f17e42e7b` (matches sealed head; merge-base/base `983a44278fe5cebbbcf8576a778c6ca3bcbc06f3`; clean porcelain). Dirty inputs: none observed.
- **Author account:** PR flyingrobots/agent-hub#99 body; issue #98 §§2d–4 (acceptance, out-of-scope).
- **Source inspected (at sealed head):** `src/{types,adapters,cli,links,mcp,primitives,import,import-cli,project}.ts`; `test/grok-target.test.ts`; `test/import.test.ts` (grok switch arm); living docs under `docs/topics/{sync,mcp,primitives,import,project}/`, `README.md`, `GLOSSARY.md`, `CHANGELOG.md`, `skills/agent-hub/SKILL.md`.
- **Executed:** `cd ~/git/agent-hub-wt-grok && bun test test/grok-target.test.ts` → exit 0, 7 pass / 0 fail (artifact `artifacts/bun-test-grok-target.txt`, sha256 `34903c1729399074b6d56a3e511b1748cf3e019facae465deeb90b407f7379fa`). Network for probes: none. Subject mutations: none.
- **Reported (read-only):** `gh pr checks 99` — `test (macos-latest)` and `test (ubuntu-latest)` pass at this head.
- **Not read:** sibling evidence under `evidence/watson` or `evidence/moriarty`. Full local `bun test` / `bun run typecheck` not re-run in this inquiry (CI green cited separately).
- **Prior knowledge:** none of this head’s bytes; general Baker Street vocabulary from the packet only.

Blob map: `artifacts/manifest-blobs.txt`.

---

## Claims

### H-C-1

- **Proposition:** At head `cdfafa1…`, `grok` is a member of `AgentId` / `ALL_AGENTS`, and `parseTargetSelector` accepts `grok`, `grok:mcp`, and `grok:links`; CLI `--targets` help names `grok`.
- **Asserting source:** Acceptance criteria; issue #98 §2d.
- **Assessment:** SUPPORTED
- **Basis:** SOURCE, EXECUTED
- **Evidence:** `repo:src/types.ts#L1-L9@cdfafa1586e502ca76ab41731cc2d02f17e42e7b`; `repo:src/types.ts#L242-L248@cdfafa1586e502ca76ab41731cc2d02f17e42e7b`; `repo:src/cli.ts` help diff vs `origin/main`; `artifacts/bun-test-grok-target.txt` (selector test pass).
- **Reasoning:** Type union and `ALL_AGENTS` include `grok`; parser returns both-domain and single-domain selectors; unit test asserts the three forms.
- **Limits:** Does not prove every CLI argv path beyond `parseTargetSelector` / help text.

### H-C-2

- **Proposition:** Sync links hub rules to `$GROK_HOME/rules/AGENTS.md` and skills to `$GROK_HOME/skills/<name>`, with a presence gate that skips the target when the Grok root directory is absent; absolute `GROK_HOME` / `SyncOptions.grokHome` is honored.
- **Asserting source:** Acceptance; issue #98 §2b/2d.
- **Assessment:** SUPPORTED
- **Basis:** SOURCE, EXECUTED
- **Evidence:** `repo:src/adapters.ts#L33-L35@cdfafa1586e502ca76ab41731cc2d02f17e42e7b` (`base: "grok"`, `rulesRel: "rules/AGENTS.md"`); `repo:src/adapters.ts#L52-L66@cdfafa1586e502ca76ab41731cc2d02f17e42e7b`; `repo:src/links.ts#L542-L546@cdfafa1586e502ca76ab41731cc2d02f17e42e7b` (`existsSync(rootDir)` continue); executed E2E cases in `test/grok-target.test.ts` (links, custom root, absent root).
- **Reasoning:** Link target and `resolveGrokHome` match the documented layout; planner skips missing roots; tests confirm symlinks, `--check` 0, and no create-on-absent.
- **Limits:** Machine-instructions retarget covered by one E2E; relative `GROK_HOME` ignore is documented/source-visible but not a dedicated expect in the grok suite.

### H-C-3

- **Proposition:** Grok MCP compile writes `[mcp_servers.*]` in `$GROK_HOME/config.toml`, maps hub `${env:NAME}` → `${NAME}`, supports stdio/http/sse, and uses the shared surgical TOML rewriter so unrelated tables survive; presence gate on MCP root; default mode `0o600` when creating.
- **Asserting source:** Acceptance; issue #98 §2d.
- **Assessment:** SUPPORTED
- **Basis:** SOURCE, EXECUTED
- **Evidence:** `repo:src/adapters.ts#L444-L469@cdfafa1586e502ca76ab41731cc2d02f17e42e7b` (`format: "toml"`, `mapSpecRefs` → `` `${name}` ``, transports including sse); `repo:src/mcp.ts#L1092-L1138@cdfafa1586e502ca76ab41731cc2d02f17e42e7b` and `L1444-L1450` (`rewriteCodexToml`); `repo:src/adapters.ts#L448` `defaultMode: 0o600`; executed compile unit + surgical E2E (stdio + sse + `[models]` preserved + prune) in `artifacts/bun-test-grok-target.txt`.
- **Reasoning:** Adapter matches Codex’s TOML/`mcp_servers` editor path; compile unit covers all three transports; sync E2E proves surgical preservation and prune for managed servers.
- **Limits:** Sync E2E does not exercise an `http` remote write (only compile unit). File mode after write is shared Codex path (`targetMode`) and not re-asserted in `grok-target.test.ts`. Comment/order preservation is the pre-existing Codex editor contract, not re-proved for a Grok-shaped fixture beyond the `[models]` table.

### H-C-4

- **Proposition:** Hub commands and agents sync to Grok as Claude-like Markdown under `$GROK_HOME/{commands,agents}/`, with presence gate on the Grok root.
- **Asserting source:** Acceptance; issue #98 §2d.
- **Assessment:** SUPPORTED
- **Basis:** SOURCE, EXECUTED
- **Evidence:** `repo:src/primitives.ts#L72-L78@cdfafa1586e502ca76ab41731cc2d02f17e42e7b`; `repo:src/primitives.ts#L117` (`TARGETABLE` includes `grok`); `repo:src/primitives.ts#L201-L211` (`argument-hint` / `model: inherit` with Claude); `repo:src/primitives.ts#L270` presence skip; E2E `hub commands and agents sync to Grok as Markdown` in executed suite.
- **Reasoning:** Primitive target row and render rules mirror Claude Markdown; test checks body/frontmatter and ledger ownership.
- **Limits:** Scoped via `grok:links` in the same sync domain as links; no separate negative test for `grok:mcp` excluding primitives beyond shared domain rules.

### H-C-5

- **Proposition:** Project mode does not claim or write Grok outputs (no project-mode `.grok/config.toml`).
- **Asserting source:** Acceptance; issue #98 §4 Out; CHANGELOG; skill.
- **Assessment:** SUPPORTED
- **Basis:** SOURCE
- **Evidence:** `repo:src/project.ts#L39-L47@cdfafa1586e502ca76ab41731cc2d02f17e42e7b` (`PROJECT_MCP_AGENTS` / `FILE_OUTPUTS` omit grok); `repo:skills/agent-hub/SKILL.md` (“Antigravity and Grok Build are not written in project mode”); `docs/topics/project/README.md` does not list a Grok project path.
- **Reasoning:** Canonical project writers have no grok entry; skill states non-support; topic silence is not a claim of support.
- **Limits:** No new `project.test.ts` analogue of “Antigravity is never written” for Grok (pre-existing Antigravity-only gate test). Not EXECUTED here.

### H-C-6

- **Proposition (acceptance wording):** This PR does not productize `import`/`pull` from Grok, and living surfaces do not claim Grok import/pull support.
- **Asserting source:** Case acceptance; issue #98 §2d last bullet and §4 Out.
- **Assessment:** REFUTED (as a single compound “no productization / no claim”)
- **Basis:** SOURCE, INFERENCE
- **Evidence:**
  - Productization / enablement: `repo:src/import.ts#L59-L66@cdfafa1586e502ca76ab41731cc2d02f17e42e7b` and `#L210-L233` (`fromNative` + `decompileEntry` `grok`); `repo:src/import.ts#L254` TOML round-trip gate; `repo:src/import-cli.ts#L145-L147` (`chooseAgents` → all `ALL_AGENTS`); `repo:src/import-cli.ts#L538` help lists `grok` in `--from`.
  - Non-claim in topic docs: `docs/topics/import/README.md` MCP path list omits `$GROK_HOME/config.toml`; import property suite still iterates five agents (`test/import.test.ts` `AGENTS` array; comment “Out of import property suite”).
  - Disclosure tension: `CHANGELOG.md` Unreleased says import/pull “do not yet treat Grok as a first-class source beyond reading an installed `$GROK_HOME` when present.”
- **Reasoning:** Adding `grok` to `ALL_AGENTS` makes default `import` read and decompile an installed Grok home; CLI help advertises `--from grok`. That is import/pull from Grok, which issue §4 places out of scope, and it is a user-facing claim despite the CHANGELOG hedge and silent import topic. Split: topic non-claim holds; CLI claim and behavioral enablement do not.
- **Limits:** No EXECUTED `import --from grok` / default-import E2E in this inquiry; conclusion is from call graph and help text. Property suite deliberately excludes grok.

### H-C-7

- **Proposition:** Bun tests and living docs cover the shared adapter contract for the new target (selectors, links, MCP compile/surgical edit, primitives, presence/`GROK_HOME`).
- **Asserting source:** Acceptance; issue #98 §2e / DoD.
- **Assessment:** SUPPORTED
- **Basis:** SOURCE, EXECUTED, REPORTED
- **Evidence:** `test/grok-target.test.ts` (7 cases); topic test-plan rows SYNC-LINK-25–27, SYNC-MI-20, MCP-CMP-6, MCP-ENV-18, PRIM-GROK-1; sync/mcp/primitives READMEs, README, GLOSSARY, CHANGELOG, skill; executed scoped suite; REPORTED CI green on PR #99.
- **Reasoning:** Contract surfaces named in acceptance have named tests and living-doc rows; scoped suite passes at sealed head; CI reports full test jobs pass.
- **Limits:** This inquiry did not re-run the full local matrix; http sync E2E and file-mode asserts remain thin (see H-C-3 limits). Import/project gaps are intentional per scope, not coverage of the sync contract.

---

## Findings

### H-F-1 — Import/pull from Grok enabled and CLI-claimed despite out-of-scope / non-claim bar

- **Related claims / contracts:** H-C-6; issue #98 §4 Out (`sync-agents import` / `pull` from Grok); acceptance “no import/pull productization” / “project mode and import/pull do not claim Grok support”; CHANGELOG Unreleased hedge.
- **Status:** CONFIRMED
- **Basis:** SOURCE, INFERENCE
- **Evidence:** Citations under H-C-6; especially `import-cli.ts` `--from` help naming `grok`, `chooseAgents` → `ALL_AGENTS`, and `import.ts` `grok` decompile/round-trip path.
- **Impact:** Operator runs `sync-agents import` (or `pull --from grok`) on a machine with `$GROK_HOME` → Grok is treated as an import source via decompile, while issue scope and CHANGELOG tell maintainers it is not first-class / out of scope, and import living docs omit Grok paths → wrong expectation about support and test coverage (property suite still “five adapters”).
- **Severity:** MODERATE — bounded integrity of the acceptance/out-of-scope story and operator guidance; not a failure of the sync adapter itself.
- **Prevalence:** Any host with an installed Grok root when default `import` runs; any user reading `--from` help. Exact field rates UNKNOWN.
- **Origin:** INTRODUCED
- **Intentionality:** UNKNOWN (plumbing to keep `ALL_AGENTS` exhaustive is plausible; advertising `--from grok` is a deliberate string edit).
- **Disclosure:** PARTIAL — CHANGELOG discloses non-first-class import/pull; CLI and decompile go further than “reading when present.” Audience: maintainers / PR author — UNDISCLOSED as a scope breach; operators see CLI claim.
- **Disposition:** REQUIRED_REPAIR (violates recorded acceptance / out-of-scope contract for claim and productization of import/pull). Minimal paths: exclude `grok` from import/pull agent selection and `--from` help until a later issue, **or** reopen scope and productize (docs + IMP-* tests) honestly.
- **Decision relevance:** Bears on undraft acceptance bullet “no import/pull productization” / “do not claim Grok support.” Does not by itself refute H-C-1–H-C-5 or H-C-7’s sync-contract coverage.
- **Next check:** Execute `import --from grok` / default import against a fixture `$GROK_HOME` and compare to CHANGELOG wording; confirm whether front office treats CLI listing alone as disqualifying for undraft.

---

## Coverage limits

- No sibling testimony consulted.
- No mutant/falsification probes beyond the maintained `grok-target` suite.
- Full local `bun test` / typecheck / `bash -n` not executed here; CI pass is REPORTED only.
- Project non-write for Grok: SOURCE only.
- Import behavior: SOURCE/INFERENCE only (H-F-1).
- Grok native user-guide under a real `$GROK_HOME/docs/user-guide/` not opened; layout taken from issue + repo docs.
- Pre-existing TOML editor edge refusals relied upon, not re-enumerated for Grok.

## Next checks (for front office / later roles)

1. Adjudicate H-F-1 against undraft vs merge bars (packet asks undraft only).
2. Optional: assert `config.toml` mode `0600` after first Grok MCP write; add http server to surgical E2E.
3. Optional: gate or productize import consistently with §4.
