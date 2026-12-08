# Commands and agents: test plan

Contract ledger for [commands and agents](README.md).

| ID | Requirement | Oracle | Level | Status | Test |
| --- | --- | --- | --- | --- | --- |
| PRIM-CMD-1 | A command syncs to every agent with a commands directory, in its own shape; zero churn | File contents; `--check` 0; no sync ops on re-run | E2E | Implemented | `primitives.test.ts › a command syncs to every agent with a commands directory, in each agent's own shape` |
| PRIM-AGT-1 | An agent syncs to Claude, OpenCode (subagent), Cursor and Codex (TOML) | Parsed frontmatter / TOML | E2E | Implemented | `primitives.test.ts › an agent definition syncs to Claude, OpenCode (as a subagent), Cursor and Codex (TOML)` |
| PRIM-GROK-1 | Hub commands and agents sync to Grok Build as Markdown under `$GROK_HOME` | File contents; ledger owns the command path | E2E | Implemented | `grok-target.test.ts › hub commands and agents sync to Grok as Markdown` |
| PRIM-SKIP-1 | An agent without its root directory is skipped | Nothing created | E2E | Implemented | `primitives.test.ts › an agent whose root directory does not exist is skipped` |
| PRIM-REF-1 | Incompatible frontmatter or body fails closed; nothing written | Exit 1 naming the field; no files | E2E | Implemented | `primitives.test.ts › incompatible frontmatter or body fails closed, and nothing is written` |
| PRIM-TGT-1 | `targets.<agent>` reaches that agent only | File contents | E2E | Implemented | `primitives.test.ts › targets.<agent> adds frontmatter for that agent only` |
| PRIM-OWN-1 | Removal prunes unchanged files; an edited one is a conflict until `--force` | Files; ledger | E2E | Implemented | `primitives.test.ts › removing a command prunes the files agent-hub wrote; an edited one is a conflict and kept` |
| PRIM-OWN-2 | An identical unmanaged file is adopted only with `--adopt`; a different one is replaced only with `--force` | Exit codes; basis; contents | E2E | Implemented | `primitives.test.ts › an existing file agent-hub did not write: identical is adopted with --adopt, different is replaced only with --force` |
| PRIM-SCOPE-1 | A scoped run touches only active targets' files, and only in the links domain | Files | E2E | Implemented | `primitives.test.ts › a scoped run writes and prunes only the active targets' files` |
| PRIM-REC-1 | An interrupted write is reconciled by the next run | Ledger record; `--check` 0 | E2E | Implemented | `primitives.test.ts › a write interrupted after the file and before the ledger is reconciled by the next run` |
| PRIM-OWN-3 | A user's edit survives a hub change until --force | Exit codes; files | E2E | Implemented | `primitives.test.ts › a user's edit to a generated file survives a hub change: conflict, kept, until --force` |
| PRIM-OWN-4 | A symlink or directory destination is refused even with --force | Exit codes; files | E2E | Implemented | `primitives.test.ts › a destination that is a symlink or a directory is refused, even with --force` |
| PRIM-OWN-5 | A directory symlinked into the hub, or shared by two agents, is refused | Exit codes; files | E2E | Implemented | `primitives.test.ts › an agent directory symlinked into the hub, or two agents sharing one directory, is refused` |
| PRIM-OWN-6 | CRLF, BOM or a blank first line never bypass validation | Exit codes; files | E2E | Implemented | `primitives.test.ts › CRLF, a BOM or a blank first line never lets frontmatter through unvalidated` |
| PRIM-OWN-7 | Empty and end-of-file frontmatter accepted; README.md ignored | Exit codes; files | E2E | Implemented | `primitives.test.ts › valid frontmatter edge forms are accepted: empty, and closing at end of file` |
| PRIM-OWN-8 | Codex TOML is always valid | Exit codes; files | E2E | Implemented | `primitives.test.ts › Codex TOML is always valid: DEL escaped, managed keys refused, odd keys quoted, numbers checked` |
| PRIM-OWN-9 | A body opening with a frontmatter-like block is refused | Exit 1; nothing written | E2E | Implemented | `primitives.test.ts › a body that opens with a frontmatter-like block is refused, whatever came first` |
| PRIM-OWN-10 | A dangling or looping symlinked agent directory is refused before any write | Exit 1 naming it | E2E | Implemented | `primitives.test.ts › a dangling or looping symlinked agent directory is refused before any write` |
| PRIM-DEF-1 | A file changed between planning and applying is left alone | Exit code; file; ledger | E2E | Implemented | `primitives.test.ts › a file changed between planning and applying is left alone` |
| PRIM-DEF-2 | New files are written 0644 | Exit code; file; ledger | E2E | Implemented | `primitives.test.ts › new files are written 0644` |
| PRIM-DEF-3 | Codex extra keys are written in sorted order | Exit code; file; ledger | E2E | Implemented | `primitives.test.ts › Codex extra keys are written in sorted order` |
| PRIM-DEF-4 | A file that already matches with a stale ledger digest gets a ledger-only refresh | Exit code; file; ledger | E2E | Implemented | `primitives.test.ts › a file that already matches with a stale ledger digest gets a ledger-only refresh` |
| PRIM-DEF-5 | Malformed frontmatter values are refused: non-string description, non-mapping targets, unknown or non-mapping target, empty agent body | Exit code; file; ledger | E2E | Implemented | `primitives.test.ts › malformed frontmatter values are refused: non-string description, non-mapping targets, unknown or non-mapping target, empty agent body` |
| PRIM-DEF-6 | A recorded file outside any agent's commands or agents directory is never pruned | Exit code; file; ledger | E2E | Implemented | `primitives.test.ts › a recorded file outside any agent's commands or agents directory is never pruned` |
