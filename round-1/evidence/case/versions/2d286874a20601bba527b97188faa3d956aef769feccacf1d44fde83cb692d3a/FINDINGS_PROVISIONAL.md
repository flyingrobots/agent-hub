<!-- case-input-sha256: 2d286874a20601bba527b97188faa3d956aef769feccacf1d44fde83cb692d3a -->

# Provisional findings

## Findings

```json
[
  {
    "basis": [
      "SOURCE",
      "EXECUTED"
    ],
    "disposition": "ACCEPTED",
    "id": "F-1",
    "mechanism": "import/pull accepted grok via ALL_AGENTS and CLI --from help while acceptance and CHANGELOG carved import out of scope",
    "notes": "REQUIRED_REPAIR applied on subject branch 213147f: IMPORTABLE_AGENTS excludes grok; CLI --from refused; default import skips $GROK_HOME; docs cite #100. Validated by RED then GREEN tests and full suite 387 pass.",
    "severity": "MODERATE",
    "sources": [
      "holmes:H-F-1",
      "watson:W-F-1",
      "repo:src/import-cli.ts@cdfafa1"
    ],
    "status": "CONFIRMED",
    "user_acceptance": null
  },
  {
    "basis": [
      "SOURCE",
      "EXECUTED"
    ],
    "disposition": "ACCEPTED",
    "id": "F-2",
    "mechanism": "import-cli adoptAfter omitted SyncOptions.grokHome so programmatic ImportOptions.grokHome without env adopted into ~/.grok",
    "notes": "Mitigated by threading grokHome through adoptAfter in the H-F-1 repair commit; further import productization remains flyingrobots/agent-hub#100.",
    "severity": "MODERATE",
    "sources": [
      "moriarty:M-F-1"
    ],
    "status": "CONFIRMED"
  },
  {
    "basis": [
      "SOURCE"
    ],
    "disposition": "FOLLOW_UP",
    "id": "F-3",
    "mechanism": "PR body Test plan checkboxes unchecked at first examination",
    "notes": "Process signaling; updated when undrafting.",
    "severity": "LOW",
    "sources": [
      "watson:W-F-2"
    ],
    "status": "CONFIRMED"
  }
]
```
