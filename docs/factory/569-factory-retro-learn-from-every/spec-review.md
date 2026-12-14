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
