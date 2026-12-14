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
