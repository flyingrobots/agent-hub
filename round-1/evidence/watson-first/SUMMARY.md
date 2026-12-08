# Watson first deposition — SUMMARY

Case `BS-agent-hub-99-r1` · head `cdfafa1586e502ca76ab41731cc2d02f17e42e7b` · PR #99 (draft)  
Role: blind reader · no probes · no decision · no repairs

## Executive (≤3 sentences)

Home-mode **sync** for `grok` is documented coherently across README, CHANGELOG, sync/mcp/primitives topics, the agent-hub skill, and `test/grok-target.test.ts` / test-plan rows. The place a maintainer would mis-trust undraft is the **import/pull boundary**: CHANGELOG says not first-class while CLI `--from` lists `grok` and decompile code ships without import ledger coverage. The PR body’s unchecked Test plan also fails to show verification for undraft.

## Reader risks

| Risk | ID | Severity |
| --- | --- | --- |
| CLI/skill vs CHANGELOG disagreement on import/pull for Grok → wrong scope or unsupported `import`/`pull --from grok` | W-F-1 | MODERATE |
| Unchecked PR Test plan vs “Implemented” living rows → cannot confirm green from PR alone | W-F-2 | LOW |
| Import test plan still “five adapters” after sixth AgentId | W-F-3 | LOW |

## Contract clarity (sync)

**Clear enough** for presence gate, `$GROK_HOME` absolute-or-default, links, surgical MCP TOML + `${NAME}`, stdio/http/sse, primitives Markdown, project-mode exclusion. Tests are cited and look purpose-built; not executed in this pass.

## Undraft hesitation (reader, not Agency decision)

I would not undraft on docs alone until the import/CLI story matches the CHANGELOG carve-out (or import is honestly in-scope with tests), and until verification is visible. Sync-contract docs/tests *read* ready; the public boundary around import does not.

## Artifacts

- Full deposition: `evidence/watson/WATSON_FIRST.md`
- Claims: W-C-1 … W-C-5  
- Findings: W-F-1 … W-F-3  
