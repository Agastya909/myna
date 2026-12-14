---
tier: low
blocking: [F1, F2]
findings:
  F1: blocking
  F2: blocking
  F3: follow-up
  F4: follow-up
---

## Verdict

Low tier: no row of `risk.md` matches (scripts, skills, agents and docs only). Blocking: F1, F2.

- F1: a retro whose `started` falls back to a git author date is left out of `pnpm factory:retros`, so the 5 backfill jobs with no ledger would drop out of every count.
- F2: the retro agent's scope rule says "never another skill" beside a path that allows every `factory*` skill, so the agent can drop a valid proposal.

Follow-ups: https://github.com/dhruvsaxena1998/myna/issues/580

## Frozen tests

`node scripts/frozen-tests.mjs`: 6 frozen tests unchanged.

## Spec

No findings. Every criterion is done (AC1 to AC8 and AC15 by reading, AC9 to AC14 by their frozen tests), every changed line traces to a criterion, and the 3 listed wiki pages say what `context.md` says.

## Standards

### F2: The proposal scope rule reads two ways

- axis: standards
- where: `.claude/agents/factory-retro.md:36`
- failure: "a path under `.claude/skills/factory*/` … Never … another skill." `factory*/` matches `factory-review`, `factory-build` and `factory-write`, which are other skills. An agent reading "another skill" can drop a valid proposal for `factory-review`.
- impact: valid proposals get dropped — the owner — any retro with a proposal for a `factory-*` skill
- source: `.claude/skills/factory-write/agents.md` (one meaning per rule); spec AC2, Q15
- ruling: blocking. An instruction an agent reads two ways is a wrong instruction; the fix is one phrase: "a skill outside these paths".
- missed_by: none

### F3: The quote limit of 8 words is written in three places

- axis: standards
- where: `scripts/factory-messages.mjs:11`, `.claude/agents/factory-retro.md:30`, `.claude/skills/factory/stages/7-merge.md` (*The retro run*)
- failure: a change to `QUOTE_WORDS` leaves the agent text at 8.
- impact: a retro fails the quote check for a cause the agent can't know — the owner — only when the constant changes
- source: smells.md, duplicated code
- ruling: follow-up (#580)

### F4: The failure handlers are copied into both new scripts

- axis: standards
- where: `scripts/factory-messages.mjs:14-20,152-153`, `scripts/factory-retros.mjs:15-21,80-81`
- failure: a change to the fixed-line rule (ADR 0006) in one copy doesn't reach the others.
- impact: a script could leak input in an error line — the owner — rarely
- source: smells.md, duplicated code
- ruling: follow-up (#580)

## Correctness

### F1: A retro whose `started` is a git author date is dropped from `pnpm factory:retros`

- axis: correctness
- where: `.claude/skills/factory/formats/retro.md:13`, `scripts/factory-retros.mjs:15,23-28`
- failure: with no ledger, `started` falls back to "the author date of the oldest commit". `git log --format=%aI` gives a local offset such as `2026-12-13T16:13:31+05:30`. `ISO` accepts only a `Z` time, so `time()` throws and the retro is left out with "can't read its frontmatter".
- impact: the backfill jobs 472, 478, 483, 505 and 518 have no ledger, so all 5 drop out of every pattern and before/after count — the owner — every job with no ledger
- source: spec AC13; `formats/retro.md` `started`
- ruling: blocking. Fix the format and the agent to write the fallback date in UTC (`git log --format=%ad --date=iso-strict-local` with `TZ=UTC`, or convert), so the frozen AC13 test still holds; a test of a fallback date goes in first.
- missed_by: spec review

## Manual checks

None.
