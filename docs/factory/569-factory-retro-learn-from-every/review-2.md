---
tier: low
blocking: [F5]
findings:
  F5: blocking
---

## Verdict

Low tier. Blocking: F5. The fixes of F1 and F2 hold: with a commit authored at +05:30, the named command prints `2026-12-13T10:43:31Z`, which the script accepts, and `tests 20, pass 20, fail 0`. The round 2 limit (`max_rounds: 2`) is used up.

- F5: the agent's step 4 says `started` is "the UTC author date of `formats/retro.md`", which reads as the date of that file.

## Frozen tests

6 frozen tests unchanged.

## Spec

No findings.

## Standards

### F5: The agent's line names the wrong source for `started`

- axis: standards
- where: `.claude/agents/factory-retro.md:46`
- failure: "With no ledger, `started` is the UTC author date of `formats/retro.md`." Read literally, it is the author date of the file `formats/retro.md`, a date from an unrelated commit.
- impact: a wrong `started` ending in `Z`, so the retro is counted in the wrong before/after window — the owner — every job with no ledger, the whole backfill
- source: F1 fix; `.claude/skills/factory-write/agents.md` (one meaning per rule)
- ruling: blocking. Fix: "With no ledger, take `started` from the command in `formats/retro.md`, *started*."
- missed_by: none

## Correctness

No findings.

## Manual checks

None.
