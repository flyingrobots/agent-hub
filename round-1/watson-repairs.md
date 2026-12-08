# Watson — Recall (repairs + probe triage)

Case: `BS-agent-hub-99-r1`  
Subject: `flyingrobots/agent-hub` PR #99 @ `cdfafa1586e502ca76ab41731cc2d02f17e42e7b`  
Phase: recall  
Frozen first deposition: `evidence/watson/WATSON_FIRST.md` (unchanged)  
Sibling testimony read: `evidence/holmes/HOLMES.md`, `evidence/moriarty/MORIARTY.md`  
Provisional front-office map: H-F-1 / W-F-1 (MODERATE; Holmes REQUIRED_REPAIR); W-F-2 (LOW, FOLLOW_UP); W-F-3 (LOW, tied to W-F-1)  
`plain: false`

## Prior exposure (this context)

New context performing recall on the frozen first deposition. I did not author WATSON_FIRST.md. Material claims below reconcile that deposition with Holmes and Moriarty; repairs are PROPOSED unless noted.

---

## 1) Agreement / disagreement with Holmes and Moriarty

### Material agreements

| Topic | Watson first | Holmes | Moriarty | Recall posture |
| --- | --- | --- | --- | --- |
| Sync adapter contract (AgentId, links, MCP TOML + `${NAME}`, SSE, primitives, presence / absolute `GROK_HOME`) | W-C-1/2 SUPPORTED (SOURCE only) | H-C-1–4, H-C-7 SUPPORTED (SOURCE + EXECUTED; CI REPORTED) | M-A-0…7, M-A-11 NOT_REPRODUCED | **Agree.** Holmes/Moriarty execute what Watson only read. Sync readiness for undraft holds on the adapter itself. |
| Project mode excludes Grok | W-C-3 SUPPORTED | H-C-5 SUPPORTED | M-A-6 NOT_REPRODUCED | **Agree.** |
| Import/pull “not productized / not claimed” fails as a coherent public boundary | W-C-4 REFUTED → **W-F-1** CONFIRMED MODERATE | H-C-6 REFUTED → **H-F-1** CONFIRMED MODERATE **REQUIRED_REPAIR** | M-A-8: no silent decompile hole; treated CHANGELOG hedge + “five adapters” as exclusion drift, not product defect | **Agree with Holmes on substance and disposition elevation.** Same mechanism: `--from` lists `grok`, `chooseAgents` → `ALL_AGENTS`, decompile/`fromNative` wired; CHANGELOG + issue #98 §4 Out / acceptance “no import/pull productization.” Watson first left disposition FOLLOW_UP pending recall; adverse-consequence rule now met via (a) acceptance/out-of-scope contract and (b) operator wrong action → **REQUIRED_REPAIR**. Moriarty’s narrower non-finding on “productization claim in code path” does not refute the CLI/default-import *claim and enablement* Holmes and Watson named. |
| Import ledger “five adapters” stale vs sixth AgentId | **W-F-3** LOW | folded into H-C-6 / H-F-1 evidence | noted; not raised as M-F | **Agree it is real drift; severity LOW; repaired by the same carve-out path as W-F-1 / H-F-1, or by #100 productization.** |
| PR Test plan unchecked | **W-F-2** LOW FOLLOW_UP | not a finding; cites EXECUTED suite + REPORTED CI green | baseline green | **Agree LOW process.** Does not refute sync contract; does not satisfy undraft *signaling* alone. CI + Holmes execution reduce urgency vs first deposition. |

### Material disagreement / new material from Moriarty

| Topic | Position | Recall |
| --- | --- | --- |
| **M-F-1** — `adoptAfter` / import-cli `runSync` omits `SyncOptions.grokHome` while `ImportOptions.grokHome` is used for native reads | Moriarty CONFIRMED MODERATE, disposition **FOLLOW_UP** (import productization excluded; CLI+`$GROK_HOME` OK) | **Agree as a real INTRODUCED threading defect** (Watson first could not see it without probes). **Disagree that it forces undraft refusal** under recorded exclusions — same as Moriarty. Prefer keep **FOLLOW_UP** and fold into flyingrobots/agent-hub#100 (or a one-line thread if import remains reachable). If THIS_CHANGE removes Grok from import/pull selection, the CLI `--from grok` trigger shrinks; programmatic `runImport({ grokHome, adopt })` remains a footgun until threaded. |
| Holmes optional next checks (0600 mode assert; http surgical E2E) | Suggested | **Agree FOLLOW_UP hygiene**, not REQUIRED_REPAIR for undraft. |

### Disposition reconciliation (provisional findings)

| ID | Severity | Recall disposition | Notes |
| --- | --- | --- | --- |
| H-F-1 / W-F-1 | MODERATE | **REQUIRED_REPAIR** | Align Watson with Holmes. Prefer restore acceptance carve-out (exclude Grok from import/pull surfaces) rather than full productization in this PR. |
| W-F-2 | LOW | **FOLLOW_UP** | Process / PR body; CI green is REPORTED corroboration. |
| W-F-3 | LOW | **FOLLOW_UP** (same fix train as W-R-1/W-R-2) | Living import ledger vs six AgentIds. |
| M-F-1 | MODERATE | **FOLLOW_UP** | Out of undraft acceptance for sync target; cite #100. |

No CRITICAL or HIGH findings from any investigator. No open severity-precedence bar against READY after REQUIRED_REPAIR lands.

---

## 2) Repair Menu

Order: decision necessity → impact → yield. Validation: **PROPOSED** (recall does not implement). Prefer THIS_CHANGE carve-out over productizing import in PR #99. Full productization tracked as **flyingrobots/agent-hub#100**.

### W-R-1 — Exclude `grok` from import/pull agent selection and `--from` help

| Field | Value |
| --- | --- |
| Finding IDs | H-F-1, W-F-1 (primary); W-F-3 (partial) |
| Type | CODE (+ small help-string DOC surface) |
| Concrete edit | Introduce an importable-agents list (or filter) of the five existing import sources; **do not** use raw `ALL_AGENTS` for `chooseAgents`, default import loops, or `--from` `agentArg` / `IMPORT_USAGE`. Reject `--from grok` with a clear message that Grok import/pull is not productized (point to #100). Keep `grok` in `ALL_AGENTS` for **sync** `--targets`. Leave `decompileEntry` / `fromNative` / `roundTripDiff` `grok` arms in place for type exhaustiveness and compile symmetry, but **unreachable from CLI** once selection excludes `grok`. |
| Audience | Operators / skill-following agents reading `--from` help; maintainers judging acceptance “no import/pull productization.” |
| Rationale | Restores the acceptance carve-out and stops default `import` from treating an installed `$GROK_HOME` as a first-class source while CHANGELOG and issue §4 say otherwise. |
| Effort | Small (≈0.5–1 h): one constant + help + parse rejection + maybe one unit assert that `--from grok` fails / default import agents omit grok. |
| Disposition | **REQUIRED_REPAIR** |
| Scope | **THIS_CHANGE** |
| Dependencies | None. Complements W-R-2. |
| Acceptance check | `IMPORT_USAGE` / `--from` error text list five agents only; `parseSubcommand("import"|"pull", …)` rejects `grok`; default import agent set excludes `grok`; sync `--targets grok` still works; `bun test test/grok-target.test.ts` remains green. |
| Validation | PROPOSED |

### W-R-2 — Align CHANGELOG / skill / import docs with the carve-out + #100

| Field | Value |
| --- | --- |
| Finding IDs | H-F-1, W-F-1, W-F-3 |
| Type | CHANGELOG, DOC |
| Concrete edit | CHANGELOG Unreleased: state explicitly that **import/pull do not accept `grok`** in this release (not merely “not first-class”), and that productization is **flyingrobots/agent-hub#100**. Skill: keep Grok in sync golden-rule paths; where import/pull guidance says “`--from <agent>`”, do not imply Grok is eligible (brief carve-out or link #100). `docs/topics/import/README.md` / `test-plan.md`: keep “five adapters” for the **import property suite**, or rephrase as “all import-productized adapters (Grok deferred to #100)” so AgentId growth is not misread as import coverage. |
| Audience | Maintainers undrafting; operators reading skill after undraft. |
| Rationale | DOC/CHANGELOG alone cannot satisfy REQUIRED_REPAIR without W-R-1 (CLI would still enable), but without W-R-2 a reader of only CHANGELOG/skill could still mis-infer transitional “reading when present” as supported pull. Wrong action: attempt `import`/`pull --from grok` expecting supported round-trip. Violated contract: acceptance non-claim bar. |
| Effort | Small (≈0.5 h). |
| Disposition | **REQUIRED_REPAIR** (paired with W-R-1; DOC without CODE is insufficient) |
| Scope | **THIS_CHANGE** |
| Dependencies | W-R-1 (same story). |
| Acceptance check | No living surface claims `--from grok` or “six adapters” for import round-trip; CHANGELOG names #100. |
| Validation | PROPOSED |

### W-R-3 — PR body Test plan hygiene

| Field | Value |
| --- | --- |
| Finding IDs | W-F-2 |
| Type | PR_BODY |
| Concrete edit | Tick items that are actually done at the repaired head (Bun tests / living docs / Baker Street as applicable); leave merge-only gates unchecked. |
| Audience | Maintainers using the PR checklist as undraft signal. |
| Rationale | Process clarity; CI already green (REPORTED). Not an acceptance-contract defect. |
| Effort | Trivial. |
| Disposition | **FOLLOW_UP** |
| Scope | **THIS_CHANGE** (cheap) or author hygiene before undraft |
| Dependencies | Prefer after W-R-1/W-R-2 land so Baker Street / test ticks match reality. |
| Acceptance check | Checkboxes reflect executed/known state; no false “all green” claim. |
| Validation | PROPOSED |

### W-R-4 — Thread `grokHome` into import-cli `runSync` / adopt (M-F-1)

| Field | Value |
| --- | --- |
| Finding IDs | M-F-1 |
| Type | CODE, TEST |
| Concrete edit | Pass resolved `grokHome: opts.grokHome` (same resolution as `runImport`/`runPull`) into every `runSync` from `import-cli.ts` (`adoptAfter` and skill sync paths). Add regression mirroring Moriarty M-A-9 (custom `ImportOptions.grokHome`, env unset, adopt must not mutate `~/.grok`). |
| Audience | Programmatic API callers; future #100 operators. |
| Rationale | Real wrong-tree mutation under documented option. Out of sync-target acceptance; CLI+env path works today. |
| Effort | Small once import of Grok remains or returns (≈1 h + test). |
| Disposition | **FOLLOW_UP** |
| Scope | **FOLLOW_UP** — prefer with **flyingrobots/agent-hub#100**; optional opportunistic THIS_CHANGE if W-R-1 still leaves programmatic `from:"grok"` reachable via library API. |
| Dependencies | Best with #100 productization + IMP-* coverage; if W-R-1 blocks CLI only, library path may still need the thread. |
| Acceptance check | M-A-9 oracle: adopt writes only under custom root when `grokHome` set and `GROK_HOME` unset. |
| Validation | PROPOSED (probe M-A-9 EXECUTED by Moriarty; extracted test not yet maintained). |

### W-R-5 — Optional sync-suite thickeners (Holmes next checks)

| Field | Value |
| --- | --- |
| Finding IDs | none open (coverage limits on H-C-3) |
| Type | TEST |
| Concrete edit | Assert `config.toml` mode `0600` after first Grok MCP create; add `http` transport to surgical sync E2E alongside sse. |
| Audience | Maintainers of grok-target suite. |
| Rationale | Yield / confidence; not required by adverse-consequence rule for undraft. |
| Effort | Small. |
| Disposition | **FOLLOW_UP** |
| Scope | **FOLLOW_UP** |
| Dependencies | None. |
| Acceptance check | New expects fail under deliberate mode/`http` mutants. |
| Validation | PROPOSED |

### Batched follow-ups (non-blocking for undraft once W-R-1+W-R-2 done)

- W-R-3 (PR body), W-R-4 (M-F-1 / #100), W-R-5 (suite thickeners).
- Productize import/pull honestly under **flyingrobots/agent-hub#100** (docs + IMP-RT-* including grok + CLI re-enable).

---

## 3) Probe triage

| ID | Origin | Intended contract | Disposition | Rationale | Linked repairs | Validation / remaining |
| --- | --- | --- | --- | --- | --- | --- |
| W-P-1 | M-A-0 | Maintained grok suite green at sealed head | **ARCHIVE** | Investigative baseline; suite already maintained (`test/grok-target.test.ts`). | — | Artifact retained; no new promotion. |
| W-P-2 | M-A-1, M-A-5, M-A-5b | Absolute / relative `GROK_HOME`, presence, machine-rules under custom home | **ARCHIVE** | NOT_REPRODUCED; covered by existing grok-target E2E + SOURCE. | — | — |
| W-P-3 | M-A-2, M-A-4 | `${env:NAME}`→`${NAME}`; SSE allowed for grok | **ARCHIVE** | NOT_REPRODUCED; compile unit in grok-target. | — | — |
| W-P-4 | M-A-3, M-A-11 | Surgical TOML preserves non-mcp tables / comments | **ARCHIVE** | NOT_REPRODUCED; existing surgical E2E + rewriter unit. | W-R-5 optional http thicken | — |
| W-P-5 | M-A-6 | Project mode never accepts `.grok/…` | **ARCHIVE** | NOT_REPRODUCED; SOURCE `PROJECT_MCP_AGENTS`. | — | — |
| W-P-6 | M-A-7 | Primitives Markdown + custom home | **ARCHIVE** | NOT_REPRODUCED; PRIM-GROK-1 / grok-target. | — | — |
| W-P-7 | M-A-8 | Decompile exhaustiveness / round-trip; no silent hole | **ARCHIVE** | NOT_REPRODUCED for silent hole; property suite exclusion intentional until #100. | W-R-1 (CLI unreachable), #100 | — |
| W-P-8 | M-A-9 / M-A-9b | `ImportOptions.grokHome` survives adopt/`runSync` | **MINIMIZE_THEN_PROMOTE** (when import of Grok is in scope) | CONFIRMED_FINDING M-F-1; extract minimal regression (custom home, env unset, adopt oracle). Until then keep under #100 / specialized import suite. | W-R-4 | PROPOSED; mutation calibration not run in this recall. |
| W-P-9 | M-A-10 | Relative `grokHome` link vs MCP root divergence | **ARCHIVE** | INCONCLUSIVE for product/`runSync` (resolver always first); library footgun note only. | — | No M-F. |

Holmes EXECUTED `bun test test/grok-target.test.ts` (7 pass): treated as corroboration of maintained suite, not a new probe to graduate.

---

## 4) Undraft vs REQUIRED_REPAIR

**Yes — undraft should wait on the REQUIRED_REPAIR pair (W-R-1 + W-R-2).**

Reason: acceptance criteria explicitly include “no import/pull productization in this PR” / non-claim of Grok support for import/pull. H-F-1 / W-F-1 is CONFIRMED MODERATE with an adverse consequence that meets the records rule (contract violation + wrong operator action). Path to a scoped READY/undraft recommendation:

1. Land **W-R-1** and **W-R-2** on the branch (carve-out; cite #100).
2. Re-run `bun test test/grok-target.test.ts` (and a focused import parse rejection check if added).
3. Optionally **W-R-3** for PR signaling.
4. Do **not** block undraft on M-F-1 / W-R-4 / W-R-5 / W-F-2 alone once the carve-out is honest — unless front office elevates ImportOptions completeness into this PR’s bar.

Holmes’s investigator posture matches: sync bullets supported; import non-claim bullet does not until H-F-1 repaired or waived. Watson first undraft hesitation is thereby answered by a concrete repair path rather than by rejecting the sync adapter.

---

## Limits

- Recall proposes; does not patch the subject or re-execute Moriarty probes.
- Did not re-litigate Grok native user-guide bytes.
- Issue #100 title/body confirmed OPEN via `gh` (REPORTED) as the productization follow-up cited above.
- Agency decision and decision-check remain front office / checker work.

## Freeze

This file is the recall deposition. Do not rewrite `WATSON_FIRST.md`.
