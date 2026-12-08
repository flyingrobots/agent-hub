# Watson — First deposition (blind)

Case: `BS-agent-hub-99-r1`  
Subject: `flyingrobots/agent-hub` PR #99 @ `cdfafa1586e502ca76ab41731cc2d02f17e42e7b`  
Phase: initial_inquiry (first deposition only)  
Requested decision (context only; not adjudicated here): ready to undraft for correctly adding the `grok` target under the shared adapter contract?  
`plain: false`

## Prior exposure

Fresh investigator context for this case. I have not read Holmes or Moriarty outputs under `$TMPDIR/…`. I did not author this PR. Workspace memory indexes for agent-hub were empty of topics. Any ambient familiarity with agent-hub from host rules is not used as evidence of this head’s behaviour.

## Audience

- **Maintainers** of `flyingrobots/agent-hub` deciding whether to undraft PR #99 (not merge).
- **PR author** (secondary), checking whether living docs and tests make the scoped contract readable.
- **Operators / skill-following agents** are in scope only where the bundled skill or CLI would steer them after undraft; project-mode and import/pull productization are disclosed as out of this PR’s first-class claim.

## Available material (what I read)

| Source | Locator |
| --- | --- |
| Sealed HEAD | `cdfafa1586e502ca76ab41731cc2d02f17e42e7b` (verified `git rev-parse`) |
| Base / merge-base | `983a44278fe5cebbbcf8576a778c6ca3bcbc06f3` (`origin/main`) |
| Diff | `git diff origin/main...HEAD` (20 files, +437/−68) |
| PR metadata | `gh pr view 99` — draft OPEN; body Summary + unchecked Test plan |
| Living docs | README, CHANGELOG Unreleased, GLOSSARY, `docs/topics/{sync,mcp,primitives}/**`, `skills/agent-hub/SKILL.md` |
| Key src | `types.ts`, `adapters.ts`, `links.ts`, `mcp.ts`, `primitives.ts`, `cli.ts`, `import.ts`, `import-cli.ts` |
| Tests | `test/grok-target.test.ts` (new), `test/import.test.ts` (diff hunk) |
| Import living docs (unchanged by PR) | `docs/topics/import/README.md`, `docs/topics/import/test-plan.md` (spot-read for cross-claim) |

**Not run:** no Bun tests, no mutants, no install. Watson first deposition runs no probes.

**Not opened:** Holmes/Moriarty evidence trees; `src/project.ts` beyond grep confirmation that `--project` still routes away from home sync; Grok Build vendor docs cited under `$GROK_HOME/docs/user-guide/`.

## Comprehension (what a first-time maintainer would take away)

I could follow the change readily enough as a new first-class home-mode target:

1. `grok` joins `AgentId` / `ALL_AGENTS` and `--targets grok|grok:mcp|grok:links`.
2. Presence gate: sync only if `$GROK_HOME` root exists (absolute `$GROK_HOME`, else `~/.grok`; relative env ignored, parallel to XDG).
3. Links: `rules/AGENTS.md` and `skills/<name>` under that root; machine instructions retarget rules like other agents.
4. MCP: surgical TOML into `[mcp_servers.*]` on `$GROK_HOME/config.toml`; hub `${env:NAME}` → `${NAME}`; stdio/http/sse; unrelated tables preserved (as tested and documented).
5. Primitives: Claude-like Markdown under `{commands,agents}/` with `argument-hint` / `model: inherit` where applicable.
6. Disclosed non-goals: project mode does not write Grok; CHANGELOG says import/pull are not yet first-class beyond reading an installed `$GROK_HOME`.

Living sync/mcp/primitives docs, README table, CHANGELOG Added bullet, skill golden-rule paths, and `grok-target.test.ts` plus test-plan rows (SYNC-LINK-25..27, SYNC-MI-20, MCP-CMP-6, MCP-ENV-18, PRIM-GROK-1) largely agree on that **sync** contract. A maintainer asking only “does home sync for Grok look like the other adapters?” gets a coherent story.

## Per-perspective answers

### Maintainer (undraft?)

**Do I need to change anything before undraft?** From the PR surface alone: yes, I would hesitate—Test plan checkboxes are all empty, including “RED then GREEN Bun tests” and “Baker Street + Footprint before merge,” while the living test plans mark grok rows **Implemented**. I cannot tell from the PR body whether verification happened.

**Can I tell the sync contract from this?** Mostly yes: paths, env expansion, presence gate, transports, primitives shape, and project-mode exclusion are stated in more than one maintained place and mirrored in `test/grok-target.test.ts`.

**Where I would mis-trust:** import/pull. CHANGELOG and acceptance framing say not productized; CLI `--from` help lists `grok`; `decompileEntry` / `fromNative` grow a `grok` case; property suite still says “five adapters” and excludes `grok` with a stub comment. That is not a clean “out of scope” boundary for an undraft reader.

### Operator / skill-following agent (after undraft)

**Do I need to change anything?** If `~/.grok` (or absolute `$GROK_HOME`) already exists, the next `sync-agents` would start managing it—same presence-gate pattern as other targets. Skill text now includes Grok in the sync set and golden-rule paths. Project mode is clearly carved out.

**Wrong action risk:** skill still says, when the user already has agent configs, run `import` / `pull --from <agent>`. With Grok listed as an Agent and `--from` accepting `grok`, a careful reader of the skill+CLI could try import/pull from Grok expecting the same first-class round-trip story as Claude/Cursor, while CHANGELOG and the import test ledger still describe a five-adapter world and omit Grok’s `config.toml` from the import README’s “what import reads” list.

### Consumer of dual skill discovery note

Sync README notes Grok also discovers `~/.agents/skills/` on its own, and that managed `<gh>/skills` still give ownership. I could follow that. Mild confusion possible (“why link if Grok already sees the hub?”) but the ownership rationale is stated; not a wrong-action trap by itself.

## Claims

### W-C-1

**Proposition:** Living docs (sync/mcp/primitives READMEs, README table, CHANGELOG Unreleased, agent-hub skill) present `grok` as a home-mode sync target with `$GROK_HOME` (absolute or `~/.grok`), presence skip, MCP `[mcp_servers.*]` + `${NAME}`, and Claude-like primitives.  
**Assessment:** SUPPORTED  
**Basis:** SOURCE  
**Evidence:** diff hunks for those files @ `cdfafa1586e502ca76ab41731cc2d02f17e42e7b`; e.g. sync README `<gh>` definition; mcp README env table + layout table; primitives README row; CHANGELOG Added.  
**Limits:** Does not establish runtime correctness (no EXECUTED checks in this deposition).

### W-C-2

**Proposition:** `test/grok-target.test.ts` and the cited sync/mcp/primitives test-plan rows are the intended maintained oracle for the grok sync contract listed in acceptance criteria (selectors, links, absolute home, MCP compile/preserve/prune, machine instructions, primitives).  
**Assessment:** SUPPORTED (as documentation intent)  
**Basis:** SOURCE  
**Evidence:** `docs/topics/*/test-plan.md` rows naming `grok-target.test.ts`; file contents covering those scenarios.  
**Limits:** Status “Implemented” is a ledger claim; this pass did not execute the suite. PR body Test plan remains unchecked.

### W-C-3

**Proposition:** This PR does not claim project-mode Grok outputs.  
**Assessment:** SUPPORTED  
**Basis:** SOURCE  
**Evidence:** CHANGELOG (“Project mode … do not yet treat Grok…”); skill (“Antigravity and Grok Build are not written in project mode”); CLI `--project` still describes repo project files without Grok paths.  
**Limits:** Did not deep-read `src/project.ts` for accidental writes.

### W-C-4

**Proposition:** Import/pull for Grok are clearly *not* first-class in this PR, with docs, CLI, and tests aligned on that boundary.  
**Assessment:** REFUTED  
**Basis:** SOURCE  
**Evidence:** CHANGELOG denies first-class import/pull; `import-cli.ts` help lists `--from … grok`; `import.ts` adds `case "grok"` decompile and Claude-like `${VAR}` mapping; `import.test.ts` keeps `AGENTS` at five adapters and comments grok “Out of import property suite until … #98 green”; `docs/topics/import/test-plan.md` still “all five adapters”; import README “what import reads” omits `$GROK_HOME/config.toml`.  
**Limits:** Behaviour of `import --from grok` at runtime not executed here.

### W-C-5

**Proposition:** A maintainer reading only the PR body can tell that the Bun contract tests for grok were run green and that undraft gates are satisfied.  
**Assessment:** REFUTED  
**Basis:** SOURCE  
**Evidence:** `gh pr view 99` body Test plan items all unchecked (`[ ]`), including RED/GREEN Bun tests and Baker Street before merge; draft still `isDraft: true`.

## Findings

### W-F-1 — Import/pull boundary is contradictory for the intended reader

- **Related claims:** W-C-4; acceptance criterion “not claimed … no import/pull productization in this PR”
- **Status:** CONFIRMED  
- **Basis:** SOURCE  
- **Evidence:** CHANGELOG Unreleased vs `src/import-cli.ts` `--from` help listing `grok`; `src/import.ts` grok decompile/`fromNative`; `test/import.test.ts` exclusion comment; unchanged `docs/topics/import/{README,test-plan}.md` (“five adapters”; no Grok MCP path in “what import reads”); skill import guidance + Grok now named as a synced agent.
- **Impact:** Maintainer or skill-following agent deciding “is import from Grok in scope?” → either treats CLI as authorization to rely on import/pull for Grok (while property suite and CHANGELOG say otherwise) or undrafts believing import is fully out of scope while the CLI advertises `grok` and decompile code shipped → wrong scope decision or unsupported operator path.
- **Severity:** MODERATE — meaningful bounded impairment of the undraft/scope contract, not a demonstrated sync breakage.
- **Prevalence:** UNKNOWN (any reader of CLI help + CHANGELOG + skill).
- **Origin:** INTRODUCED (this PR wires grok into import surfaces while documenting non-productization).
- **Intentionality:** UNKNOWN (may be transitional wiring for later productization).
- **Disclosure:** DISCLOSED to maintainers that import/pull are not first-class (CHANGELOG); UNDISCLOSED as a *consistent* boundary to CLI/skill readers who see `grok` on `--from`.
- **Disposition:** FOLLOW_UP for this deposition (adverse consequence is wrong scope/action; repairs belong to recall). Decision-relevant to “correctly … under shared adapter contract” if undraft is read as shipping a coherent public contract.
- **Next check:** Holmes/Moriarty or EXECUTED `import --from grok` plan against fixtures; whether undraft acceptance requires CLI/docs to match the CHANGELOG carve-out.

### W-F-2 — PR body does not show verification state for undraft

- **Related claims:** W-C-2, W-C-5  
- **Status:** CONFIRMED  
- **Basis:** SOURCE  
- **Evidence:** PR #99 body Test plan all `[ ]`; living test plans mark grok rows Implemented; draft flag true.
- **Impact:** Maintainer using the PR checklist as the undraft gate → cannot confirm from the artifact that Bun tests / docs gate / Baker Street ran → may undraft on docs alone or delay without a clear signal.
- **Severity:** LOW — process/signaling impairment; not itself a product defect.
- **Prevalence:** N/A (single PR surface).
- **Origin:** INTRODUCED (draft hygiene).
- **Intentionality:** UNKNOWN  
- **Disclosure:** UNDISCLOSED as completed work (checkboxes empty).
- **Disposition:** FOLLOW_UP  
- **Next check:** Author ticks or CI green on the head; not a substitute for executing tests in a later probe phase.

### W-F-3 — Import contract ledger still says “five adapters” after AgentId grows to six

- **Related claims:** W-C-4  
- **Status:** CONFIRMED  
- **Basis:** SOURCE  
- **Evidence:** `docs/topics/import/test-plan.md` IMP-RT-1 wording; `test/import.test.ts` `AGENTS` array omitting `grok` while `nativeGenerator` has a `grok` case for exhaustiveness.
- **Impact:** Maintainer reading import as part of “shared adapter contract” completeness → believes round-trip property still covers every AgentId → over-trusts import coverage for grok.
- **Severity:** LOW if import is honestly out of product scope; rises if CLI listing is taken as in-scope.
- **Prevalence:** UNKNOWN  
- **Origin:** INTRODUCED (AgentId expanded; import ledger not updated).  
- **Intentionality:** YES relative to “out of property suite” comment; still leaves the living “five adapters” sentence stale.  
- **Disclosure:** Partially DISCLOSED in the test comment; UNDISCLOSED in the import test-plan table.  
- **Disposition:** FOLLOW_UP (tied to W-F-1).  
- **Next check:** Either keep import surfaces off `grok` until productized, or extend IMP-RT-* and docs—out of Watson’s repair phase.

## Observations that are not findings

- Sync/mcp/primitives living docs are unusually aligned for a new target; I would trust them for home sync behaviour more than the PR body.
- README target table omits commands/agents (true for all rows); primitives docs cover Grok—no inconsistency beyond the table’s usual scope.
- `PRIM-CMD-1` / `PRIM-AGT-1` cited tests still name Claude/OpenCode/Cursor/Codex explicitly; Grok is covered by `PRIM-GROK-1` instead. A reader of only PRIM-CMD-1 might think “every commands agent” excludes Grok; the separate row repairs that if read.
- Dual discovery of hub skills vs `$GROK_HOME/skills` is explained; not raised as a defect.
- Absolute `$GROK_HOME` / relative ignored is documented beside XDG; CLI `--help` does not name `$GROK_HOME` (XDG env vars are similarly env-driven)—mild omission, not a wrong-action trap given sync README.

## Limits

- Blind reader pass only; no sibling testimony; no execution.
- Did not verify Grok Build’s real user-guide shapes against shipped compile output beyond what the repo asserts.
- Did not inspect CI configuration for this PR.
- Import/project exclusions in the case header were respected as scope; contradictions at those boundaries are reported as reader-contract issues, not as a full import audit.

## Freeze

This file is the frozen first deposition. Corrections belong in errata; recall must not rewrite it.
