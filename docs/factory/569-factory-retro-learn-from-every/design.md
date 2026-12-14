# Design

How the builder carries out [spec.md](spec.md). Words are those of [context.md](context.md#glossary).

## Outputs

| File | Change |
|---|---|
| `.claude/skills/factory/formats/retro.md` | New: the `retro.md` format (*retro.md* below) |
| `.claude/skills/factory/format.md` | *Pack* table: a `retro.md` row, written by `factory-retro`, committed to `main` |
| `.claude/agents/factory-retro.md` | New: the retro agent (*The agent* below) |
| `.claude/skills/factory/stages/7-merge.md` | New step 7.4 (*The retro run*); `wt remove`, `done` and *Suggest the next job* become 7.5, 7.6 and 7.7; *Done when* names the retro's result |
| `.claude/skills/factory/SKILL.md` | *Commands*: `/factory retro <id>`, `/factory retros`; `argument-hint`; *Abandoning* runs *The retro run* and points to step 7.7; *Receipts* lists `factory-retro` |
| `.claude/skills/factory/formats/review.md`, `.claude/skills/factory/stages/5-review.md` | `- missed_by:` on each blocking finding |
| `.claude/factory/config.md` | *Models* row `retro`; new `## Retro` section with `retro_milestone`; *Local overrides* lists `retro_milestone` among the keys it replaces |
| `scripts/factory-messages.mjs`, `tests/factory-messages.node-test.mjs` | New script and its tests (AC9 to AC11) |
| `scripts/factory-retros.mjs`, `tests/factory-retros.node-test.mjs` | New script and its tests (AC12 to AC14) |
| `package.json` | `"factory:messages": "node scripts/factory-messages.mjs"`, `"factory:retros": "node scripts/factory-retros.mjs"` |
| `GLOSSARY.md` | **Retro** under `## Factory` |
| `docs/wiki/factory/*.md` | The lines of [context.md](context.md#wiki-pages) *Wiki pages* |
| `docs/adr/0008-factory-retro-paraphrases-owner-messages.md` | The ADR of [context.md](context.md#new-adr) *New ADR*, with [`adr.md`](../../../.claude/skills/factory-domain/adr.md) |

No app code changes, and the gate runs as for any code change (the scripts and tests are code).

## retro.md

`docs/factory/<id>-<slug>/retro.md`. Frontmatter, each value after `v` and `id` one line of JSON where it is not a plain word, as in `formats/ledger.md`:

```yaml
v: 1
id: 547
ended: merged                 # merged | abandoned
started: "2026-12-13T10:43:31.000Z"   # the ledger's started; else the author date of the oldest commit of the job branch; else of the oldest commit on main that touches the pack
owner_messages: read          # read | partial | none: the status line of pnpm factory:messages
patterns: [patch-loop, rare-case]     # each tag of ## Misses once; [] when there is no miss
proposals: [{"id":"P1","pattern":"patch-loop","filed":null}]   # [] with No proposals.; filed is an issue number once filed
```

Body, answer first:

1. A lead of one to three lines: cost and time from `ledger.md` (`$56.16, 21.6 h, 17.9 h of it owner wait`), or `no ledger`; the number of misses and proposals; and, when `owner_messages` is not `read`, one line that the owner's messages were not read, or read in part (Q8).
2. `## Proposals`, first because it is what the owner acts on: `### P<n>: <the change in one line>`, then `- file:` (a path under `.claude/`), `- change:`, `- saves:` (the cost and the stage, from the misses), `- pattern:`, `- jobs:` (the ids that show the pattern, this one included), `- recurring: yes | no`, `- filed: #<n> | no`. Or the line `No proposals.`
3. `## Misses`: `### M<n>: <what happened>`, then `- pattern:`, `- cost:` (minutes, dollars or rounds, from the ledger and the pack), `- should have caught it:` (a stage of `format.md` *Runtime state*, `interview` or `none`), `- evidence:` (pack links: `questions.md` Q42, `review-1.md` F3, `spec-review.md` Cycle 9). An owner message used as evidence is one line of paraphrase, with its date.
4. `## Went well`: one line each, or `Nothing to note.`

The pattern tags, each with one line in `formats/retro.md`: `stale-context`, `reference-missed`, `ui-late`, `rubber-stamp`, `guessed-assumption`, `carry-over`, `rare-case`, `patch-loop`, `size-late`, `test-wrong`, `build-miss`, `review-miss`, `gate-flake`, `owner-correction`, `other`. Only a filed improvement issue adds a tag, by changing this list. A pattern is **recurring** when the output of `pnpm factory:retros` shows it in a job other than this one.

Ranking: the agent orders proposals by the cost the change would have saved, summed over the jobs that show the pattern (the cost of each job's misses of that pattern), and keeps the first 3. A miss tagged `other` can back a proposal like any tag.

## The agent

`.claude/agents/factory-retro.md`, tools `Read, Grep, Glob, Write, Bash`. Write it with `factory-write` and its `agents.md`. Its brief from the foreman: the checkout path, the pack path, the job id, `merged` or `abandoned`, and for an abandoned job the remote branch.

1. Read the pack: every file that exists. A merged job's pack is in the checkout. An abandoned job's pack is on `origin/factory/<id>-<slug>`: list it with `git ls-tree --name-only origin/<branch> <pack>/` and read each file with `git show`. Old packs have `trial-<n>.md`, `verify.md` and `events.md` in place of `review-<n>.md`, and no ledger: read what is there.
2. Read `factory/state/<id>/log.jsonl` of the main checkout when it exists (numbers only).
3. Run `pnpm factory:retros` and `pnpm factory:messages <id>`. Keep the owner's messages in the run only; paraphrase each one it uses in one line.
4. Write `<pack>/retro.md` in the format above. On a rerun, keep each proposal of the old file that has a `filed` number, with its line, and count it toward the 3.
5. Write nothing else: no skill, no agent, no config, no other pack file.

Receipt: `status: pass` when `retro.md` is written, `fail` when it can't be (say why on `next`), `blocked` for a refused permission. `counts: <m> misses, <p> proposals, <r> recurring`.

## The retro run

One procedure, used by step 7.4, *Abandoning* and `/factory retro <id>`. Write it once in `stages/7-merge.md` step 7.4, and have the other two point to it.

1. **The checkout.** Step 7.4: the job's worktree, which step 7.3 left at a detached `origin/main`. *Abandoning*: the job's worktree, before `wt remove`; run `git -C <wt> fetch origin && git -C <wt> checkout --detach origin/main` first, so the commit holds `retro.md` alone. `/factory retro <id>`: the job's worktree when `wt list` shows it, else `wt switch --create factory/<id>-retro --base main --no-cd -y`, removed with `wt remove factory/<id>-retro -y --reap --foreground` when the run ends, whatever its result.
2. Start `factory-retro` on the `retro` model of `state.md` `models`, or `config.md`'s default when `state.md` has none (older jobs).
3. `git -C <wt> status --porcelain` lists only `<pack>/retro.md`. Anything else: the retro failed.
4. `pnpm factory:messages <id> --check <pack>/retro.md` exits 0. Any other result: the retro failed.
5. `git -C <wt> add -- <pack>/retro.md && git -C <wt> commit -m "Factory #<id>: retro" -- <pack>/retro.md`, then `git -C <wt> push origin HEAD:main`. No `--force`, no `--no-verify`. The pre-push hook skips the gate for a push that changes only `docs/` (A4).
6. A rejected push: `git -C <wt> fetch origin && git -C <wt> rebase origin/main`, then push once more. A second failure: the retro failed.
7. **A failed retro:** `git -C <wt> reset --hard origin/main` and `git -C <wt> clean -fd -- docs/factory`, so nothing of the run stays; go on to the next step; in the report, one line: the retro of #<id> failed, at which step, and `/factory retro <id>` runs it again. The job stays `done` or `abandoned` (Q7).
8. **A retro that passed:** show its proposals as one non-blocking question (AC4): the question "Which proposals should become issues?", one option per proposal (`P1: <change>`, marked recurring where it is), the option "file none", and the recommendation to file the recurring ones. With `No proposals.`, one line. No `waiting`, nothing in `questions.md`: the job is over.

## Filing proposals

When the owner answers (AC7), in this session or a later one: for each picked proposal, tracker *Create* with the title `Factory: <the change>`, the milestone `retro_milestone` of the merged config, the label `ready-for-agent`, and a body with the change, the file, the evidence links, the job ids and the line `Pattern: <tag>`. Then set `filed` in the frontmatter's `proposals` and the `- filed:` line, and push `retro.md` with steps 1, 3, 5 and 6 of *The retro run* (no agent, no check: the file's paraphrases were already checked, and the foreman adds only numbers). A failed push is told to the owner once, with the issue links, so the owner can rerun.

## `pnpm factory:messages <id> [--check <file>]`

`scripts/factory-messages.mjs`. Node's built-in modules only; the house style of `scripts/factory-ledgers.mjs`: a header comment, fixed one-line errors that never repeat input, `process.on("uncaughtException")` printing one line and exiting 1, `| head` closing stdout quietly. It writes no file.

1. Arguments: `<id>` a whole number, then optionally `--check <file>`. Anything else: one usage line on stderr, exit 1.
2. The job log: `factory/state/<id>/log.jsonl` under `mainCheckout(process.cwd())` (`scripts/factory-state.mjs`). Skip lines that don't parse. Keep, from `prompt` lines with `owner: true`, the set of `prompt` hashes and the set of `session` hashes. No log, or no such line: no messages.
3. The transcripts root: `$CLAUDE_CONFIG_DIR/projects` when the variable is set, else `~/.claude/projects` (A9). The tests set `CLAUDE_CONFIG_DIR` to a temp folder. For each `<root>/*/*.jsonl` whose `hash8(<file name without .jsonl>)` is a session of the set, read the file. A session with no file, or a file it can't read, makes the status `partial`.
4. A transcript line is an owner message when it parses, has `type: "user"`, has no `isMeta: true`, has a `message.content` that is a string or a list with no `tool_result` item (the text is the string, or the `text` items joined), and `hash16(promptId)` is in the prompt set (A2). Keep the first such line per prompt hash.
5. Status: `none` when no message was found and no session had a transcript, or there was no log; `partial` when a session's transcript was missing or unreadable; else `read`.
6. Without `--check`: print `owner messages: <status>`, then each message in time order (`timestamp`), as `## <ISO time>` and the text. Exit 0.
7. With `--check <file>`: normalise each owner message and the file the same way: lower case, every run of characters that is not a letter or a digit becomes one space, and the file's lines are joined with a space, keeping each word's line number. Exit 1 when any run of 8 words in a row of a message (`QUOTE_WORDS = 8`, one constant) appears in a row in the file, and print `retro quotes the owner at line <n>, <n>` with the line numbers only. Exit 0 with `no quote` otherwise, and with `nothing to check` when there are no messages. A `<file>` it can't read: one line, exit 1.

The quote check is a guard against a model's slip, not a proof of paraphrase: 8 words is the spec's default (A10).

## `pnpm factory:retros`

`scripts/factory-retros.mjs`. Same house style; reads only `docs/factory/*/retro.md` and `docs/factory/*/ledger.md` of the checkout it runs from (the git top level, as `factory-ledgers.mjs` finds it); writes nothing; no network call.

1. Any argument: one usage line, exit 1.
2. Read each `retro.md`'s frontmatter with `frontmatter` and `field` of `scripts/factory-state.mjs`. Left out, with one line naming the pack folder: no frontmatter, no `patterns`, a `patterns` that is not a `[...]` list, a `started` that is not an ISO date. Drop each tag or `pattern` that is not a `NAME`; drop a `proposals` entry that does not parse or whose `filed` is not a whole number or null.
3. Rows: each tag seen, with the jobs that list it, sorted by job count (most first), then by tag. Each row: the tag, `<k> of <n> jobs`, the job ids. `n` is the number of retros read.
4. Under a row, one line per distinct `filed` issue across all proposals with that pattern: the fix's merge time is `computed` of `docs/factory/<issue>-*/ledger.md`. With it: `#<issue> merged <YYYY-MM-DD>: before <k> of <n> jobs, after <k'> of <n'> jobs`, where before are the retros with `started` earlier than the merge time, and after the others. Without it: `#<issue> not merged`.
5. No retro read: one line, `no retro`, exit 0. Print nothing from a retro's body.

## `missed_by`

`formats/review.md`: in the `## Spec`, `## Standards`, `## Correctness` item list, after `- ruling:`, a finding ruled `blocking` has `- missed_by: interview | spec writing | spec review | proof | tests | none`: the earliest stage that had what it needed to catch it, `none` when no stage before the build could. `stages/5-review.md` *Record*: the foreman sets it when it records the ruling. `factory-review/SKILL.md` stays as it is: the record is the factory's (its `SOURCES.md` row "Record `review-<round>.md` … stays in the factory's step 5").

## Order of steps

1. `formats/retro.md`, the `format.md` row, `formats/review.md`, `stages/5-review.md`, `config.md`.
2. `scripts/factory-messages.mjs` until `tests/factory-messages.node-test.mjs` passes; then `scripts/factory-retros.mjs` until `tests/factory-retros.node-test.mjs` passes. Reuse `tempDir`, `cleanup` and `snapshot` of `tests/factory-log-fixtures.mjs`.
3. `.claude/agents/factory-retro.md`, then `stages/7-merge.md` step 7.4 and the renumbering, then `SKILL.md`.
4. `package.json`, `GLOSSARY.md`, the ADR, the wiki pages.
5. `grep -rn "step 7\.[4-7]\|7\.[4-7]" .claude docs/wiki/factory` shows no reference to an old number.
