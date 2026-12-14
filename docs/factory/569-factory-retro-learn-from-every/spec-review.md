## Cycle 3 (full)

### Goal, in my words

**Goal:** When a factory job ends, merged or abandoned, a `retro.md` reaches `main` with the job's misses, each tagged by a pattern and the stage that should have caught it, and at most 3 proposals for the factory's own skills and agents, ranked by the cost they save times the jobs that show them. The owner's typed messages feed the retro only as one-line paraphrases. The owner files the proposals worth doing as issues with one answer, now or later, and `/factory retros` shows which patterns come back and whether they stopped after their fix merged.

**Problem:** Nothing looks back at a finished job. Lessons reach the skills only when a job hurts enough that someone writes a rule by hand, and nobody counts what recurs, so nobody knows whether a rule worked.

**Not asked:** `CODE_STANDARDS.md` rules; a retro that changes a skill by itself; #570 to #575; a dashboard; the backfill run inside this job.

**Unsure:** nothing.

Differences from Q1: none.

### Gaps

No gaps.

This cycle first carried the owner's answer to Q21 into the pack, as the foreman asked: A2 is settled by `proof.md` with the new rule (no `isCompactSummary` line, every typed line of a prompt kept), A13 names the `per_page=100` lookup, AC9 adds a compaction summary and a prompt with two typed lines to its fixture, the first *Must never happen* item names the compaction summary as a failure state, design.md *`pnpm factory:messages`* step 4 keeps every matching line and leaves out summaries, and the context glossary's **Owner message** says the same. Then the full check read the pack fresh: checks 1 to 13 hold, every *Must never happen* failure state names a criterion, and no likely way at the low tier is uncovered. The quote check reads the same lines the agent gets, so it stays in step with the new rule.

### Notes for the builder

- A transcript line can show up twice (a forked or resumed session copies earlier lines): drop a repeat by its `uuid`, so each owner message prints once.
- Build the AC9 fixture's compaction summary as the proof saw it: `type: "user"`, `isCompactSummary: true`, `isVisibleInTranscriptOnly: true`, a long string content, and the owner prompt's `promptId`.
- The notes of cycles 1 and 2 still stand.

## Cycle 2 (focused, then full)

### Goal, in my words

**Goal:** When a factory job ends, merged or abandoned, a `retro.md` lands on `main` with the job's misses, each tagged by a pattern and the stage that should have caught it, and at most 3 proposals for the factory's own skills and agents, ranked by the cost they save times the jobs that show them. The owner files the ones worth doing as issues with one answer, now or later, and `/factory retros` shows which patterns come back and whether they stopped after their fix merged.

**Problem:** Nothing looks back at a finished job. Lessons reach the skills only when a job hurts enough that someone writes a rule by hand, and nobody counts what recurs, so nobody knows whether a rule worked.

**Not asked:** `CODE_STANDARDS.md` rules; a retro that changes a skill itself; #570 to #575; a dashboard; the backfill run inside this job.

**Unsure:** nothing.

Differences from Q1: none.

### Gaps

No gaps.

The focused part found nothing new: the pack has not changed since cycle 1's commit, which carried its fixes. The full check read the pack as fresh against `stages/7-merge.md`, `SKILL.md` *Abandoning*, `config.md`, `.githooks/pre-push`, `.gitignore` and the 8 backfill packs (each has `spec.md`, so Q12's merged test holds for them). Checks 1 to 13 hold; every *Must never happen* failure state names a criterion; no likely way is uncovered at the low tier.

### Notes for the builder

- *Filing proposals* runs step 3 of *The retro run* with no agent and no step 2: check only the retro worktree's status there, since there is no main-checkout status noted to compare.
- `/factory file <id> P<n>…` with no `retro.md` on `origin/main` for the job, or a `P<n>` it doesn't hold: print one line, file nothing, make no worktree.
- The main-checkout status check of step 3 also fails a retro when the owner creates a file in the main checkout while the agent runs. That costs one `/factory retro <id>`; say in the failure line that the main checkout changed, so the owner knows a rerun is enough.
- "The merged config's default" for an older job's model means the *Default* of the merged config's `retro` row.
- The cycle 1 notes still stand.

## Cycle 1 (full)

### Goal, in my words

**Goal:** When a factory job ends, merged or abandoned, a short record of what went wrong in it lands on `main`, with at most 3 changes to the factory itself, each backed by the evidence of this job and earlier ones. The owner can turn the ones worth doing into issues with one answer, and can see across jobs which kinds of problem come back and whether they stopped after their fix merged.

**Problem:** Nothing looks back at a finished job. Lessons reach the factory's skills only when a job hurts enough that the owner complains and someone writes a rule by hand, and nobody counts which problems recur, so nobody knows whether a rule worked.

**Not asked:** rules for `CODE_STANDARDS.md`; a retro that changes a skill itself; #570 to #575; a dashboard; the backfill run inside this job.

**Unsure:** what a proposal may target: "the factory's own skills and agents" (Q1) or "any file under `.claude/`" (glossary *Proposal*, AC2).

Differences from Q1: the target of a proposal (first gap below).

### Gaps

- Goal, difference from Q1: AC2 and the glossary let a proposal change any file under `.claude/`; Q1 confirms the factory's own skills and agents. Fixed in Q15. [states]
- Abandoned job, first retro: `git status --porcelain` shows the untracked pack folder, not `retro.md`, so every abandoned retro fails and a second file hides. Fixed in Q11. [break] [states]
- Push when `main` moved: the hook can't diff an unknown commit, runs the full gate, then the push is refused. Fixed in Q11 (fetch and rebase before each push; A4). [break]
- The agent writes a file in the main checkout, whose path it learns from the job log: no check catches it. Fixed in Q11. [break]
- `/factory retro <id>` on a job worktree still on its branch or an old `origin/main`: the push carries other commits. Fixed in Q11. [code]
- `/factory retro <id>` makes its worktree from local `main`, which lags `origin/main`: the agent reads an old or missing pack. Fixed in Q11. [code] [states]
- `wt remove` keeps the unmerged `factory/<id>-retro` branch, and a killed run leaves one, so the next `wt switch --create` fails. Fixed in Q11. [code] [states]
- A failed run cleans only `docs/factory`, so another untracked file stays and `wt remove` refuses the dirty worktree (AC3 "puts back every changed file"). Fixed in Q11. [code]
- Abandoned job with uncommitted work: `checkout --detach` refuses or carries the changes. Fixed in Q11. [code]
- A failed `git fetch`, `checkout`, `wt switch` or `git commit`: AC3 didn't count it as a failed retro. Fixed in Q11. [states]
- A session that ends during step 7.4: no rule for the resume or the leftover worktree. Fixed in Q11 and *Out of scope*. [states]
- Merged or abandoned: after an abandoned job's retro lands, "the pack is on `origin/main`" calls a rerun merged and loses every miss. Fixed in Q12. [break] [code] [states]
- Check 11, `filed` kept in the issue, the frontmatter and the section: no order of writes and no marker, so one failed or timed-out create files twice. Fixed in Q13. [break] [states]
- Filing in a later session: no entry point and no checkout; *Filing proposals* fit none of step 1's checkouts. Fixed in Q13. [code] [states]
- Filing through tracker *Create from free text*, which takes no milestone or label and adds its own body line. Fixed in Q13. [code]
- Check 11, `patterns` and `proposals` written twice in `retro.md` with no source named. Fixed in Q14. [break]
- Check 9 and 1, body order: the design put `## Proposals` before `## Misses`, against AC1 and #569; the lead also differed. Fixed in Q14. [code] [format] [states]
- Two vocabularies for the stage of a miss (`missed_by` against *Runtime state* stages). Fixed in Q14. [code] [states]
- `patterns` frontmatter not JSON, against the design's own rule. Fixed in Q14. [code]
- Empty state: no form for `## Misses` with no miss. Fixed in Q14. [states]
- Words: *Miss* said an earlier stage could have caught it, but `none` is allowed. Fixed in Q14. [states]
- Words: *Recurring* had three readings that differ when retros run out of order. Fixed in Q14. [states]
- Words: `partial` reused for the owner-messages status against `GLOSSARY.md` **Partial**. Fixed in Q14 (`some`). [states]
- Check 1, AC2 and the design ranked proposals two ways. Fixed in Q16. [format]
- AC13: a fix merged with no ledger printed `not merged`. Fixed in Q17. [code] [states]
- Backfill: one docs commit (Q3) against one commit per `/factory retro` run. Fixed in Q18. [states]
- Check 8, the docs line held four requirements with no AC id or tag. Fixed in Q19 (AC15). [format]
- Check 8, the *Must never happen* item on scripts linked no source. Fixed in Q19. [format]
- Check 1, AC4: the proposals question had no label or impact line for *How to show a question*. Fixed in Q19. [format]
- A retro in a session that claims another job adds its tokens to that job's log; *Out of scope* didn't say so. Fixed in Q19. [code]
- Step 3, assumptions not listed: `wt` flags, the milestone, the abandoned job's remote branch. Fixed in Q19 (A11 to A14). [break]

### Notes for the builder

- `field` of `scripts/factory-state.mjs` cuts a value at ` #`, so a JSON value holding ` #` (a proposal string) is cut. Keep the frontmatter JSON to ids, tags and numbers, or parse those keys without `field`.
- Running `pnpm factory:messages <id> --check` on the issue body file before `gh issue create` costs one line and guards the foreman's own slips.
- `--check` refuses a `retro.md` that quotes a `questions.md` answer recorded word for word from the owner. Keep evidence as links, as the format says.
- Every `stop` line of the job log carries `origins` with each prompt's `turnOrigin`; `human` marks a typed message and can back up the `owner` flag.
- AC10 and AC13 each hold several outcomes under one test name: split them into subtests so a failure shows which case broke.
- Checks 4, 5, 6, 7, 12 and 13 hold: only new keys, rows and files; 15 criteria, one job (Q2); low risk; no script makes a network call; one ADR, number 0008; `## Open` is empty.
