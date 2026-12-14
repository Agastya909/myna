# `retro.md`

Part of the job files format, [format.md](../format.md). Its *Writing rules* apply.

The job's retro: what cost it time, money or a round, and at most 3 changes to the factory's own skills and agents. `factory-retro` writes it once the job is merged or abandoned. The foreman commits it to `main` (factory skill, step 7.4, *The retro run*). A rerun replaces it.

Frontmatter. Each value after `v` and `id` that is not a plain word is one line of JSON:

```yaml
v: 1
id: 547
ended: merged                          # merged | abandoned
started: "2026-12-13T10:43:31.000Z"    # the ledger's started; else the author date of the oldest commit of the job branch; else of the oldest commit on main that touches the pack
owner_messages: read                   # read | some | none: the status line of pnpm factory:messages
patterns: ["patch-loop","rare-case"]   # each tag of ## Misses once; [] when there is no miss
proposals: [{"id":"P1","pattern":"patch-loop","filed":null}]   # [] with No proposals.; filed is an issue number once filed
```

- **The frontmatter is the source.** `pnpm factory:retros`, a rerun and filing read `patterns` and `proposals`. Build one list of misses and one of proposals, and write the frontmatter and the sections from them. Filing changes `filed` in the frontmatter and the proposal's `- filed:` line in one edit.
- Keep the JSON to ids, tags and numbers. A frontmatter reader cuts a value at ` #`.
- **`started` is UTC, ending in `Z`.** `pnpm factory:retros` leaves out a retro whose `started` has an offset such as `+05:30`, so never use `%aI`. Without a ledger, take the last line of `TZ=UTC git log --format=%ad --date=iso-strict-local` with `main..<branch>`, or with `main -- <pack>` when the branch is gone.

Then the body, in this order:

1. **The lead**, one to three lines: the job's cost and time from its `ledger.md` (`$56.16, 21.6 h, 17.9 h of it owner wait`), or `no ledger`; the number of misses and of proposals; and, when `owner_messages` is not `read`, one line that the owner's messages were not read, or read in part.
2. `## Misses`: one `### M<n>: <what happened>` per miss, with these lines, or the line `No misses.`
   - `- pattern:` one tag of *Pattern tags*.
   - `- cost:` minutes, dollars or rounds, from the ledger and the pack.
   - `- should have caught it:` one of `interview`, `spec writing`, `spec review`, `proof`, `tests`, `build`, `review` or `none`. A review finding's `missed_by` carries over as it is.
   - `- evidence:` pack links, such as `questions.md` Q42, `review-1.md` F3, `spec-review.md` Cycle 9. An owner message used as evidence is one line of paraphrase with its date, never a quote.
3. `## Proposals`: at most 3, the highest first, one `### P<n>: <the change in one line>` each, with these lines, or the line `No proposals.`
   - `- file:` one path under `.claude/skills/factory*/` or `.claude/agents/factory-*.md`.
   - `- change:` what to change in that file.
   - `- saves:` the cost and the stage, from the misses.
   - `- pattern:` the tag of the misses it answers.
   - `- jobs:` the ids of the jobs that show the pattern, this one included.
   - `- recurring: yes | no`: `yes` when the output of `pnpm factory:retros` shows the pattern in a job other than this one, whatever order the retros ran in.
   - `- filed: #<n> | no`.
4. `## Went well`: one line each, or `Nothing to note.`

## Pattern tags

A miss has one tag. Only a filed improvement issue adds a tag, by changing this list.

| Tag | A miss where |
|---|---|
| `stale-context` | an agent worked from an old copy of a file, a skill or the branch |
| `reference-missed` | a source that held the answer (a reference app, an earlier decision, the code) was not read |
| `ui-late` | a problem with what the user sees showed only at the manual check or after the merge |
| `rubber-stamp` | a check or a sign-off passed what it should have caught |
| `guessed-assumption` | an assumption nobody probed was wrong |
| `carry-over` | a problem fixed in an earlier round or job came back |
| `rare-case` | time went to a case that needs two faults together, or one that rarely happens |
| `patch-loop` | round after round patched one case of the same fault |
| `size-late` | the work was too big for one job, and that showed after the interview |
| `test-wrong` | a frozen test was wrong and needed the owner's ruling |
| `build-miss` | the build left a criterion undone or broke one that worked |
| `review-miss` | the review passed a fault that a later stage or the owner found |
| `gate-flake` | the gate failed with no fault in the change |
| `owner-correction` | the owner corrected an agent's reading or work |
| `other` | none of the above |
