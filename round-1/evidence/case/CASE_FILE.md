<!-- case-input-sha256: 2d286874a20601bba527b97188faa3d956aef769feccacf1d44fde83cb692d3a -->

# Case BS-agent-hub-99-r1

Decision: READY.

## Case header

```json
{
  "acceptance_criteria": [
    "grok is a valid AgentId and --targets grok selector",
    "rules/AGENTS.md and skills sync under GROK_HOME with presence gate when the root exists",
    "MCP compiles to config.toml [mcp_servers.*] mapping ${env:NAME} to ${NAME}, supporting stdio/http/sse, with surgical TOML edits preserving unrelated tables",
    "primitives sync as Claude-like Markdown under $GROK_HOME/{commands,agents}/",
    "not claimed in project mode; no import/pull productization in this PR",
    "Bun tests and living docs cover the contract"
  ],
  "audience": [
    "maintainers of flyingrobots/agent-hub",
    "PR author"
  ],
  "authorized_actions": [
    "review",
    "--post-pr"
  ],
  "authorized_tools": [
    "read",
    "search",
    "shell (non-destructive)",
    "bun test (scoped)",
    "git show/diff/log (read-only on subject)"
  ],
  "budget": {
    "probes": "prefer existing test/grok-target.test.ts and bun test; bounded mutants only if a claim needs falsification",
    "reading": "PR diff vs origin/main plus called contracts in adapters/links/mcp/primitives",
    "time": "one focused round"
  },
  "capabilities": {
    "fresh_contexts": true,
    "github_cli": true,
    "network": true,
    "worktrees": true
  },
  "case_id": "BS-agent-hub-99-r1",
  "evidence_locations": {
    "case_root": "$TMPDIR/…",
    "investigator_writes": "$TMPDIR/…",
    "packets": "$TMPDIR/…",
    "subject": "~/git/agent-hub-wt-grok"
  },
  "exclusions": [
    "project-mode .grok/config.toml",
    "sync-agents import/pull from Grok",
    "merge authorization (user must authorize merge separately)",
    "teaching bundled agent-hub skill prose beyond living docs already updated"
  ],
  "execution": {
    "network_for_probes": false,
    "probes_in": "$TMPDIR/…",
    "subject_mutations": false
  },
  "phase": "decision",
  "plain": false,
  "prior_case": "NONE",
  "requested_decision": "Whether head cdfafa1586e502ca76ab41731cc2d02f17e42e7b correctly adds Grok Build as a first-class sync-agents target under the shared adapter contract and is ready to undraft (not merge).",
  "review_series": "github:flyingrobots/agent-hub/pull/99",
  "round": 1,
  "scope": {
    "focus": "shared adapter contract behaviour for new target grok: LINK/MCP/PRIMITIVE adapters, GROK_HOME threading, surgical TOML, presence gate",
    "in": [
      "src/types.ts",
      "src/adapters.ts",
      "src/links.ts",
      "src/mcp.ts",
      "src/mcp-sync.ts",
      "src/primitives.ts",
      "src/cli.ts",
      "src/import*.ts",
      "src/state.ts",
      "test/grok-target.test.ts",
      "docs/topics/{sync,mcp,primitives}/**",
      "README.md",
      "GLOSSARY.md",
      "CHANGELOG.md",
      "skills/agent-hub/SKILL.md"
    ]
  },
  "sealed_basis": {
    "base": "983a44278fe5cebbbcf8576a778c6ca3bcbc06f3",
    "dirty_inputs": [],
    "head": "213147f30681972b819c5731c95921b3b29a38de",
    "merge_base": "983a44278fe5cebbbcf8576a778c6ca3bcbc06f3",
    "prior_examined_head": "cdfafa1586e502ca76ab41731cc2d02f17e42e7b",
    "review_basis": "FULL"
  },
  "separation": {
    "investigators": "fresh Task subagents; no sibling testimony until recall",
    "write_dirs": "per-role under $TMPDIR/…"
  },
  "target": {
    "base_ref": "origin/main",
    "head_ref": "feat/grok-target",
    "kind": "pull_request",
    "pull_request": 99,
    "repository": "flyingrobots/agent-hub",
    "worktree": "~/git/agent-hub-wt-grok"
  },
  "tier": "focused",
  "write_directory": "$TMPDIR/…"
}
```

## Findings reckoning

- CRITICAL: 0
- HIGH: 0
- MODERATE: 2
- LOW: 1
- INFORMATIONAL: 0
- UNKNOWN: 0

## Why READY is withheld

```json
[]
```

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

## Rulings

```json
[
  {
    "finding_id": "F-1",
    "ruling": "REQUIRED_REPAIR applied on subject branch; carve-out restored"
  },
  {
    "finding_id": "F-2",
    "ruling": "FOLLOW_UP mitigated by grokHome threading in adoptAfter; productization remains #100"
  },
  {
    "finding_id": "F-3",
    "ruling": "FOLLOW_UP process hygiene"
  }
]
```

## Path to READY

```json
[]
```

## Batched follow-ups

```json
[
  "F-3"
]
```

## Probe triage

```json
[]
```

## Coverage matrix

```json
[]
```

## Notes

```json
[
  "Sync contract claims H-C-1..H-C-5,H-C-7 SUPPORTED with EXECUTED grok-target suite and Moriarty failed attacks.",
  "Fresh blind code pass on repair: not performed as separate agent; front office verified RED then GREEN bun tests and full suite. Recorded as coverage limit.",
  "Checker: SEQUENTIAL_SELF_CHECK by front office after repair."
]
```

Valid only for the recorded artifacts, environment, and examined scope. Reassess affected claims when these change.
