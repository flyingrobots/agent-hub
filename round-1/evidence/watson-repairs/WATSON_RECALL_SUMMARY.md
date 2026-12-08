# Watson recall — SUMMARY

Case `BS-agent-hub-99-r1` · head `cdfafa1586e502ca76ab41731cc2d02f17e42e7b` · PR #99  
Phase: recall · frozen first deposition preserved · `plain: false`

## Executive (≤3 sentences)

Holmes, Watson, and Moriarty agree the **sync** adapter contract holds; the undraft blocker is **H-F-1 / W-F-1** (import/pull enabled and CLI-claimed for `grok` despite out-of-scope) — elevated to **REQUIRED_REPAIR**. Prefer **W-R-1 + W-R-2**: exclude `grok` from import/pull selection and `--from` help, keep sync, leave decompile for exhaustiveness, document carve-out + **flyingrobots/agent-hub#100**. Moriarty’s **M-F-1** (`grokHome` omitted on adopt `runSync`) is real but **FOLLOW_UP** under recorded exclusions — undraft waits on W-R-1/W-R-2, not on M-F-1.

## Repair Menu (IDs)

| ID | Scope | Disposition | One-liner |
| --- | --- | --- | --- |
| **W-R-1** | THIS_CHANGE | REQUIRED_REPAIR | Exclude `grok` from import/pull agents + `--from` help; keep sync; decompile OK but CLI-unreachable |
| **W-R-2** | THIS_CHANGE | REQUIRED_REPAIR | CHANGELOG/skill/import docs: honest carve-out + cite #100 |
| W-R-3 | THIS_CHANGE (cheap) | FOLLOW_UP | PR Test plan checkboxes |
| W-R-4 | FOLLOW_UP (#100) | FOLLOW_UP | Thread `grokHome` into import-cli `runSync`/adopt (M-F-1) |
| W-R-5 | FOLLOW_UP | FOLLOW_UP | Optional 0600 / http E2E thickeners |

## Probe triage (headline)

Archive Moriarty NOT_REPRODUCED / baseline probes (W-P-1…7, W-P-9). **MINIMIZE_THEN_PROMOTE** M-A-9 → W-P-8 when Grok import is in scope (W-R-4 / #100).

## Recommended decision path

1. Implement **W-R-1 + W-R-2** → path to undraft READY under acceptance.  
2. Tick **W-R-3** when honest.  
3. Park **W-R-4 / W-R-5** and full import productization on **#100**.  
4. **Do not undraft** while H-F-1 / W-F-1 remain unrepaired unless the acceptance bar is explicitly waived.

## Artifacts

- Full recall: `evidence/watson/WATSON_RECALL.md`
- Frozen first: `evidence/watson/WATSON_FIRST.md`
