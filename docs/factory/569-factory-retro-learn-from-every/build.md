## Round 2

### What changed

- `.claude/skills/factory/formats/retro.md`: `started` is UTC, ending in `Z`. Without a ledger, the agent takes the last line of `TZ=UTC git log --format=%ad --date=iso-strict-local` over `main..<branch>`, or `main -- <pack>`, never `%aI` (review-1 F1).
- `.claude/agents/factory-retro.md`: the same rule for `started` in step 4 (F1). The scope rule now says "a skill outside these paths" in place of "another skill" (F2).
- `tests/factory-retro-edges.node-test.mjs`: a new test for F1. It runs the command the format names on a commit dated `+05:30` and checks that `pnpm factory:retros` counts the retro. Red before the fix, because the format named no command; green after. With `%aI` the same retro is left out, as the review found.

### Gate

- app builds: pass (32 s)
- Rust tests: pass (65 s)
- clippy: pass (13 s)
- frontend types: pass (5 s)
- unit tests: pass (67 s)
- extension tests: pass (0 s)
- UI tests: fail in `pnpm gate` (0 s): port 1430 was held by job 517's vite server, started from its own worktree, so Playwright could not start its own. I left that process alone. Then pass (89 s), run alone with `pnpm test:ui` once the port was free, on the same commit.

<details><summary>Output</summary>

```
gate: app builds: pnpm tauri build --debug --no-bundle
app builds: pass (32s)
gate: Rust tests: cargo test --manifest-path src-tauri/Cargo.toml
test result: ok. 808 passed; 0 failed; 13 ignored; 0 measured; 0 filtered out; finished in 35.34s
Rust tests: pass (65s)
gate: clippy: cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets
clippy: pass (13s)
gate: frontend types: pnpm check
frontend types: pass (5s)
gate: unit tests: pnpm test:unit
ℹ tests 162
ℹ pass 162
ℹ fail 0
unit tests: pass (67s)
gate: extension tests: pnpm test:extension
ℹ tests 30
ℹ pass 30
ℹ fail 0
extension tests: pass (0s)
gate: UI tests: pnpm test:ui
Error: http://127.0.0.1:1430/settings is already used, make sure that nothing is running on the port/url or set reuseExistingServer:true in config.webServer.
UI tests: fail (0s, exit 1)
(run alone after the port was free)
  500 passed (1.5m)
UI tests: pass (89s, run alone)
```

</details>

Test counts: unit tests 161 -> 162, with the new F1 test. Rust 808, extension 30 and UI 500 are unchanged.

### Left running

None.

## Round 1

### What changed

- `scripts/factory-messages.mjs`: `pnpm factory:messages <id> [--check <file>]`, which prints the job's owner messages from the transcripts. `--check` refuses a file that holds a run of 8 words of one of them and names only its line numbers (AC9 to AC11, AC14).
- `scripts/factory-retros.mjs`: `pnpm factory:retros`, which prints one row per pattern with its jobs and, for each filed fix, the counts before and after its merge (AC12 to AC14).
- `tests/factory-retro-edges.node-test.mjs`: new tests for two edges the frozen tests leave out. A line copied into a forked session prints once. A proposal whose JSON holds ` #` still counts its filed fix.
- `package.json`: `factory:messages` and `factory:retros` (AC15).
- `.claude/skills/factory/formats/retro.md`, `format.md`: the `retro.md` format with its 15 pattern tags, and its *Pack* row (AC1).
- `.claude/agents/factory-retro.md`: the retro agent (AC2).
- `.claude/skills/factory/stages/7-merge.md`: step 7.4, *The retro run*, *The proposals question* and *Filing proposals*. The old steps 7.4 to 7.6 are now 7.5 to 7.7 (AC3, AC4, AC7).
- `.claude/skills/factory/SKILL.md`: three new commands (`/factory retro <id>`, `/factory retros`, `/factory file <id> P<n>…`), the argument hint, *Retro of a finished job*, *Receipts*, and *Abandoning*, which now runs the retro and points to step 7.7 (AC5, AC6).
- `.claude/skills/factory/trackers/github.md`: the *File a proposal* row (AC7).
- `.claude/factory/config.md`, `formats/review.md`, `stages/5-review.md`: the `retro` model row, `## Retro` with `retro_milestone`, and the `missed_by` line on each blocking finding (AC8).
- `GLOSSARY.md`, `docs/adr/0008-factory-retro-paraphrases-owner-messages.md`, `docs/wiki/factory/overview.md`, `stages.md`, `pack.md`: **Retro**, the ADR and the wiki lines of `context.md` (AC15).
- A10 probe, run after the build on job 547's owner messages: two hand-written paraphrases exit 0, and a copied sentence exits 1, naming line 3 only.

### Gate

- app builds: pass (187 s)
- Rust tests: pass (174 s)
- clippy: pass (188 s)
- frontend types: pass (6 s)
- unit tests: pass (72 s)
- extension tests: pass (0 s)
- UI tests: pass (104 s)

<details><summary>Output</summary>

```
app builds: pass (187s)
test result: ok. 808 passed; 0 failed; 13 ignored; 0 measured; 0 filtered out
Rust tests: pass (174s)
clippy: pass (188s)
frontend types: pass (6s)
ℹ tests 161
ℹ pass 161
ℹ fail 0
unit tests: pass (72s)
ℹ tests 30
ℹ pass 30
extension tests: pass (0s)
  500 passed (1.7m)
UI tests: pass (104s)
gate passed
the pass is recorded for tree 95ed821c
```

</details>

Test counts: unit tests 159 -> 161, with the 6 frozen tests red before and green after, plus the 2 new edge tests. Rust 808, extension 30 and UI 500 are unchanged.

### Left running

None.
