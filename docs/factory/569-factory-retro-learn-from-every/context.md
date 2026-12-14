# Context

## Decisions and ADRs

- [questions.md](questions.md) Q1: the confirmed goal, at most 3 proposals to the factory's own skills and agents a job, with evidence, filed with one answer, and counts of what comes back. Q2: one job. Q3 and Q10: the backfill runs after the merge, on 9 jobs. Q4: the `retro` model. Q5: `retro.md` goes to `main`, abandoned jobs included. Q6: a rerun replaces the file. Q7: a failed retro leaves the job as it is. Q8: no transcripts, no owner messages. Q9: an unanswered proposal is never asked again.
- [#569](https://github.com/dhruvsaxena1998/myna/issues/569) *Decisions taken*: every job gets a retro; step 7.4; what it reads; the owner's messages read locally and never quoted; the 15 pattern tags; the ranking; the one non-blocking question; filed issues; `missed_by`.
- [#568](https://github.com/dhruvsaxena1998/myna/issues/568): the parent, and the evidence of the 8 packs; the retro comes first so later changes can be measured.
- [`docs/adr/0004-software-factory.md`](../../adr/0004-software-factory.md): the foreman starts every subagent and talks to the owner, so the foreman, not the retro agent, asks the proposals question and files the issues.
- [`docs/adr/0006-factory-numbers-from-hooks-and-transcripts.md`](../../adr/0006-factory-numbers-from-hooks-and-transcripts.md): the job log keeps no text, only hashes. `factory:messages` reads the text from the transcripts through those hashes, at the retro only, and keeps nothing.
- [`docs/adr/0007-factory-ledger-committed-at-the-merge.md`](../../adr/0007-factory-ledger-committed-at-the-merge.md): the ledger is the retro's source of cost and time, and its `computed` stands for a fix's merge time.
- [`AGENTS.md`](../../../AGENTS.md), *Worktrees* and *Tests*: worktrees only through `wt`; a docs-only push to `main` skips the gate; never `--no-verify`.

## Glossary terms from `GLOSSARY.md`

- **Job log**, **Claim** (`## Factory`): where the session and prompt hashes that find the owner's messages come from.
- **Ledger** (`## Factory`): the job's cost and time in the retro's lead.
- **Owner wait** (`## Factory`): a cost a miss can carry.

## Code

- [`.claude/skills/factory/SKILL.md`](../../../.claude/skills/factory/SKILL.md): *Commands*, *Receipts*, *Abandoning* and *How to show a question*, which this job extends.
- [`.claude/skills/factory/stages/7-merge.md`](../../../.claude/skills/factory/stages/7-merge.md): steps 7.1 to 7.6; the retro becomes 7.4.
- [`.claude/skills/factory/stages/5-review.md`](../../../.claude/skills/factory/stages/5-review.md) and [`formats/review.md`](../../../.claude/skills/factory/formats/review.md): where `missed_by` goes.
- [`.claude/skills/factory/trackers/github.md`](../../../.claude/skills/factory/trackers/github.md): the tracker rows; *File a proposal* is new.
- [`.claude/factory/config.md`](../../../.claude/factory/config.md): *Models* and *Local overrides*.
- [`.claude/hooks/factory-log.mjs`](../../../.claude/hooks/factory-log.mjs): how `session`, `prompt` and `owner` are made (lines 15, 42-47, 59).
- [`scripts/factory-state.mjs`](../../../scripts/factory-state.mjs): `hash8`, `hash16`, `mainCheckout`, `stateRoot`, `frontmatter`, `field`, `NAME`.
- [`scripts/factory-ledgers.mjs`](../../../scripts/factory-ledgers.mjs): the house style for a read-only factory script, and its finding of the checkout's top level.
- [`tests/factory-log-fixtures.mjs`](../../../tests/factory-log-fixtures.mjs): `tempDir`, `cleanup`, `snapshot`, `repo`, `job`, `userLine`, `h8`, `h16` for the new tests.
- [`.githooks/pre-push`](../../../.githooks/pre-push): a push to `main` of `docs/` files only skips the gate (A4).
- [`.claude/agents/factory-prover.md`](../../../.claude/agents/factory-prover.md): the house form of a factory agent definition, for `factory-retro.md`.

## New ADR

- The factory retro reads the owner's messages and commits only paraphrases: the retro needs what the owner corrected, which only the owner's messages hold, but the repo is public and the job log keeps no text (ADR 0006), so the messages are read locally at the retro, never stored, and a quote check stops a copied run of words before the commit; why not leave the messages out: owner corrections are a pattern the retro must count; from [#569](https://github.com/dhruvsaxena1998/myna/issues/569) *Decisions taken* (Q1, Q8)

## Wiki pages

- `docs/wiki/factory/overview.md`: under *How it works today*, the retro at the end of every job, `/factory retro <id>`, `/factory retros` and `pnpm factory:messages`; under *Decisions*, proposals to the factory's own skills only, at most 3, filed by the owner, never applied by the retro, and why not the trial-era retro's `CODE_STANDARDS.md` rules (all 15 dropped on #478).
- `docs/wiki/factory/stages.md`: step 7.4, the retro run in a worktree of its own, after the check of `main`, and on an abandoned job before `wt remove`; a failed retro leaves the job as it is; the proposals question that waits for nothing, and `/factory file`; `missed_by` on each blocking finding.
- `docs/wiki/factory/pack.md`: `retro.md` in the pack, committed to `main` after the merge, with its pattern tags; a rerun replaces it; the line that the owner's messages are paraphrased, never quoted, under *Requirements*.

## Glossary

| Word | Meaning |
|---|---|
| Retro | A factory job's look back at its own record once it is merged or abandoned: `retro.md` in its pack, with the job's misses and at most 3 proposals for the factory. New in `GLOSSARY.md` under `## Factory`; _Avoid_: retrospective, post-mortem. Not the trial-era retro, which proposed `CODE_STANDARDS.md` rules. |
| Miss | A thing in a job that cost time, money or a round, with one pattern tag and the stage that should have caught it, or `none` when no stage could. |
| Pattern | One of the fixed tags of `formats/retro.md` (`patch-loop`, `rubber-stamp`…). A job shows a pattern when its retro's `patterns` lists it. |
| Proposal | A change to one file of the factory's own skills and agents (`.claude/skills/factory*/`, `.claude/agents/factory-*.md`) that a retro suggests, with its evidence. At most 3 a retro. |
| Recurring | A pattern that another job's retro also lists, whatever order the retros ran in. |
| Filed | A proposal the owner picked, now a GitHub issue; `filed` holds its number. |
| Fix | The job of a filed issue. Its merge time is its ledger's `computed`. |
| Owner message | A message the owner typed in a foreman session of the job: a `prompt` line of the job log with `owner: true`, and each typed line of its prompt id in the Claude Code transcript, never a compaction summary. |
| Transcripts root | The folder of Claude Code's transcripts: `$CLAUDE_CONFIG_DIR/projects`, else `~/.claude/projects`. |
| Foreman | The owner's own Claude Code session that runs the job (`SKILL.md`). |
| Ledger | A job's numbers. See `GLOSSARY.md`, **Ledger**. |
| Job log | A job's local event lines. See `GLOSSARY.md`, **Job log**. |
| Retro worktree | The worktree `factory/<id>-retro`, made from the newest `origin/main` for one retro run or one filing, and removed when it ends. |
| Left out | A `retro.md` that `factory:retros` can't read: in no row, and one line names its pack folder. |
