## Open

### Q22: The build rounds are used up with one blocking finding: how to go on?

**Blocking:** yes — the job can't reach the PR with a blocking finding open.

**Impact:** without the fix, every retro of a job with no ledger gets a wrong start date — the owner — the whole backfill.

Review round 2 found F5: one line of the retro agent's step 4 names the wrong source for `started`. The fix is that one line. The gate runs again before the PR in any case (step 6.1).

- (a) One more round: the builder fixes the line, and the review checks that line only.
- (b) Stop the job.

Recommendation: (a).

## Answered

### Q21: The proof found A2 wrong: how should the retro pick out the owner's messages?

**Answer:** (a) Leave out compaction summaries, keep every matching line of a prompt, and find the milestone with `per_page=100`. Recommendation taken. (user)

The proof (`proof.md`, A2) found two things. A line with `isCompactSummary: true`, the summary written at a compaction, passes today's owner-message rule and can share an owner prompt's id and come first. That was seen once in 147 transcripts. And 8 of 693 prompt ids cover several typed lines, so design step 4's "keep the first line per prompt hash" can drop owner messages. Separately, A13's milestone lookup sees only the first 30 milestones, and `Factory improvements` is past them.

- (a) Leave out `isCompactSummary` lines, keep every matching line of a prompt, and find the milestone with `per_page=100`. Update A2, A13, design step 4 and AC9 to match.
- (b) Keep the design, and accept the error as a known risk.

Recommendation: (a). It is three small rule changes, and it keeps model text out of what the retro treats as the owner's words.

### Q20: Keep the spec review's fixes?

**Answer:** (a) Keep them all. (user)

The spec review settled Q11 to Q19 from the recorded answers, without asking.

- (a) Keep them all.
- (b) Overturn the ones named.

Recommendation: (a).

### Q1: The goal, in my words

**Answer:** Confirmed as written below. (user)

**Goal:** When a factory job ends, merged or abandoned, the owner gets a short list of at most 3 changes to the factory's own skills and agents. Each change is backed by evidence from that job and from earlier jobs. The owner can file the ones worth doing as issues with one answer. Across jobs, the owner can see which problems keep coming back, and whether a filed fix made them stop.

**Problem:** Today nothing looks back at a finished job. A lesson reaches the skills only when a job hurts enough that the owner complains and someone writes a rule by hand (478 gave enrich check 10, 472 the size check, 547 the one-fault rule). The trial-era retro proposed up to 15 `CODE_STANDARDS.md` rules a job, and the owner dropped all 15 on job 478.

**Not asked:** rules for `CODE_STANDARDS.md`; a retro that changes a skill by itself; the changes of #570 to #575; a dashboard or a chart.

**Unsure:** whether the backfill of the 8 past jobs is part of this job (Q3).

### Q2: One job, or slices?

**Answer:** (a) One job. Recommendation taken. (user)

The work has two parts that could ship on their own: the retro itself (the agent, `retro.md`, step 7.4, `/factory retro`, `missed_by`), and `/factory retros`, the pattern counts across jobs, with each pattern's count before and after its fix merged. Together they are likely 12 to 15 criteria.

- (a) One job.
- (b) Two slices: the retro first, then `/factory retros`.

Recommendation: (a). `/factory retros` is a small script next to `pnpm factory:ledgers`, and the retro needs the same counts to rank its proposals. A second job would cost more than the part it carries.

### Q3: When does the backfill of the 8 past jobs run? [superseded by Q18]

**Answer:** (a) After the merge, as one docs commit to `main`. Recommendation taken. (user)

- (a) After the merge: the foreman runs `/factory retro <id>` on 472, 478, 483, 505, 518, 545, 547 and 565, and pushes the 8 `retro.md` files to `main` as one docs commit.
- (b) In this job: the build runs them, and they are part of the PR and its review.

Recommendation: (a). The backfill is the first real use of the merged retro. The job's tests prove the retro on one or two packs; reviewing 8 model-written files adds cost and finds nothing a test doesn't.

### Q4: The retro agent's model

**Answer:** Opus, as a new `retro` row in `config.md` *Models*, with sonnet allowed. Recommendation taken. (user)

The retro judges which stage should have caught a miss and ranks proposals: judgement work.

### Q5: Where `retro.md` is committed

**Answer:** On `main`, as a docs-only commit in the job's pack folder, after the merge. An abandoned job's retro goes to `main` too, alone in its pack folder. Recommendation taken. (user)

The merge deletes the job branch, and a docs-only push to `main` skips the gate (`.githooks/pre-push`). On `main`, every retro is counted.

### Q6: Running the retro again

**Answer:** `/factory retro <id>` on a job that has a `retro.md` replaces it. Recommendation taken. (user)

The file is derived from the record, so the newest run is the truth, and each job counts once.

### Q7: A retro that fails

**Answer:** The job stays `done` (or `abandoned`). The foreman tells the owner once, and `/factory retro <id>` runs it again. Recommendation taken. (user)

The retro never blocks or undoes the merge.

### Q8: No transcripts found

**Answer:** The retro works from the pack, the ledger and the job log alone, and its lead says the owner's messages were not read. Recommendation taken. (user)

The transcripts are local and may be on another machine or deleted.

### Q9: Proposals the owner doesn't answer

**Answer:** Never asked again. A proposal comes back only when a later retro sees the same pattern, marked recurring. Recommendation taken. (user)

One-offs never nag (the trial retro's `pending` proposals did).

### Q10: This job in the backfill

**Answer:** Job 569 joins the backfill after it merges, with the 8 jobs of Q3. Recommendation taken. (user)

It is the first job that ends with the retro on `main`.

### Q11: Where every retro runs

**Answer:** Every retro, and every filing push, runs in a worktree of its own, `factory/<id>-retro`, made with `wt` from `origin/main` right after a fetch, and removed with force (branch included) when it ends, whatever the result. A leftover one from a killed run is removed first. The run checks its worktree with untracked files listed one by one, checks that the main checkout's `git status` didn't change while the agent ran, fetches and rebases right before each push, and fails on any failed step, a git or `wt` command included. (enrich)

One rule closes the spec review's checkout gaps together: an abandoned job's dirty worktree, a job worktree still on its branch, a local `main` behind `origin/main`, an untracked pack folder hiding a second file, a push that runs the full gate because `main` moved, an unmerged retro branch that blocks the next run, a failed run that leaves files behind, and no checkout for a later filing. A failed run now throws its worktree away, which is how it "puts back every changed file" (AC3).

### Q12: How `/factory retro <id>` tells merged from abandoned

**Answer:** Merged when `<pack>/spec.md` is on `origin/main`. Abandoned when `state.md` says `abandoned`, or the `retro.md` on `origin/main` says `ended: abandoned`. Otherwise the job is not finished. (enrich)

An abandoned job's pack reaches `main` with `retro.md` alone, so "the pack is on `origin/main`" would call a rerun of an abandoned job merged. `spec.md` reaches `main` only through the merge.

### Q13: Filing proposals: entry point, order and no duplicates

**Answer:** In a later session the owner files with `/factory file <id> P<n>…`. Filing goes through a new tracker row, *File a proposal*: search for the marker `Retro: #<id> P<n>` in issue bodies, create only when none is found (milestone, `ready-for-agent`, the marker in the body), then set `filed` in the frontmatter and the `- filed:` line in one edit, then push. A failed create or push is told once with the issues made, and the same command finishes the rest. (enrich)

AC7 already promised filing in a later session but gave it no command and no checkout, and tracker *Create from free text* takes no milestone or label. The marker makes a rerun safe after one failed call.

### Q14: The `retro.md` format, one reading

**Answer:** The body order is `## Misses`, `## Proposals`, `## Went well`, as AC1 and #569 say. The lead names the number of misses and of proposals. `## Misses` with no miss says `No misses.`. The stage that should have caught a miss is one of `interview`, `spec writing`, `spec review`, `proof`, `tests`, `build`, `review` or `none`: the `missed_by` values plus `build` and `review`. `patterns` is one line of JSON like `proposals`, and the frontmatter is the source the sections are written from. A pattern is recurring when another job's retro lists it, in any order. The owner-messages status is `read`, `some` or `none`, so it doesn't reuse the glossary's **Partial**. A miss may have the stage `none`. (enrich)

### Q15: What a proposal may change

**Answer:** Only the factory's own skills and agents: files under `.claude/skills/factory*/` and `.claude/agents/factory-*.md`, as the confirmed goal (Q1) says. (enrich)

The pack said "any file under `.claude/`", which also covers the hooks, `config.md`, other skills and vendored skills.

### Q16: The ranking

**Answer:** The cost a change would save times the number of jobs that show the pattern, as #569 *Decisions taken* and AC2 say. The design now says the same. (enrich)

### Q17: A filed fix with no ledger

**Answer:** `factory:retros` prints `#<n> merge time unknown`, not `not merged`. (enrich)

A fix can merge with no ledger (the ledger step failed, or it was pushed to `main` by hand), and "not merged" would be wrong. The script reads the checkout only, so it says what it knows.

### Q18: The backfill, one commit per job

**Answer:** After the merge, the foreman runs `/factory retro <id>` on the 9 jobs of Q3 and Q10, and each run pushes its own docs commit to `main`. The backfill stays out of the PR. (enrich)

Q3 said one docs commit, but `/factory retro <id>` commits and pushes each `retro.md` itself. What the owner chose in Q3, after the merge and not reviewed in the PR, still holds.

### Q19: Format and assumption fixes

**Answer:** The docs line is now AC15, a `[reading]` criterion (15 criteria, 9 by reading). The *Must never happen* item about the scripts links #569 and ADR 0006. AC4 gives the proposals question its label and impact line. *Out of scope* says a retro run in a session that claims another job counts its tokens toward that job, and that a session ended during step 7 resumes as today. *Assumptions* gain A11 to A14, and A4 says it needs the fetch before the push. (enrich)
