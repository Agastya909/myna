## Open

### Q1: The goal, in my words

**Blocking:** yes — the spec and every later check compare against the confirmed goal.

**Impact:** a wrong goal builds the wrong retro — the owner — normal use — a new job to change it.

**Goal:** When a factory job ends, merged or abandoned, the owner gets a short list of at most 3 changes to the factory's own skills and agents. Each change is backed by evidence from that job and from earlier jobs. The owner can file the ones worth doing as issues with one answer. Across jobs, the owner can see which problems keep coming back, and whether a filed fix made them stop.

**Problem:** Today nothing looks back at a finished job. A lesson reaches the skills only when a job hurts enough that the owner complains and someone writes a rule by hand (478 gave enrich check 10, 472 the size check, 547 the one-fault rule). The trial-era retro proposed up to 15 `CODE_STANDARDS.md` rules a job, and the owner dropped all 15 on job 478.

**Not asked:** rules for `CODE_STANDARDS.md`; a retro that changes a skill by itself; the changes of #570 to #575; a dashboard or a chart.

**Unsure:** whether the backfill of the 8 past jobs is part of this job (Q3).

### Q2: One job, or slices?

**Blocking:** yes — it sets the scope of this job.

**Impact:** a split adds a second job's spec and review cost — the owner — normal use — cheap to change before the spec.

The work has two parts that could ship on their own: the retro itself (the agent, `retro.md`, step 7.4, `/factory retro`, `missed_by`), and `/factory retros`, the pattern counts across jobs, with each pattern's count before and after its fix merged. Together they are likely 12 to 15 criteria.

- (a) One job.
- (b) Two slices: the retro first, then `/factory retros`.

Recommendation: (a). `/factory retros` is a small script next to `pnpm factory:ledgers`, and the retro needs the same counts to rank its proposals. A second job would cost more than the part it carries.

### Q3: When does the backfill of the 8 past jobs run?

**Blocking:** yes — it decides whether 8 retro files are part of this PR.

**Impact:** 8 retros in the PR make the review read 8 model-written files — the owner — normal use — cheap either way.

- (a) After the merge: the foreman runs `/factory retro <id>` on 472, 478, 483, 505, 518, 545, 547 and 565, and pushes the 8 `retro.md` files to `main` as one docs commit.
- (b) In this job: the build runs them, and they are part of the PR and its review.

Recommendation: (a). The backfill is the first real use of the merged retro. The job's tests prove the retro on one or two packs; reviewing 8 model-written files adds cost and finds nothing a test doesn't.
