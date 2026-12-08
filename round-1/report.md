## Current findings

No open REQUIRED_REPAIR remains on head `213147f30681972b819c5731c95921b3b29a38de`.

### F-1 (repaired) — Import/pull advertised `grok` despite carve-out

> *Holmes set the CLI help beside the CHANGELOG.* “The adapter counts correctly,” said he. “The door marked *import* still bore the new name.”

**Evidence:** At `cdfafa1`, `--from` listed `grok` and default import read `$GROK_HOME` while acceptance and issue #98 excluded import productization (H-F-1 / W-F-1).

**Repair (landed on subject branch):** `IMPORTABLE_AGENTS` excludes `grok`; CLI and default import refuse; CHANGELOG/skill/import docs cite flyingrobots/agent-hub#100. RED then GREEN tests in `import-cli.test.ts`; full suite 387 pass.

### F-2 (accepted follow-up, mitigated) — `adoptAfter` omitted `grokHome`

> *Moriarty tapped the adopt path.* “Call without the environment,” said he, “and the wrong tree answers.”

**Evidence:** M-A-9 / M-F-1. Mitigated by threading `grokHome` through `adoptAfter` in the same repair commit. Remaining import productization stays on #100.

### F-3 (FOLLOW_UP, LOW) — PR Test plan checkboxes

Process signaling only; updated at undraft.
