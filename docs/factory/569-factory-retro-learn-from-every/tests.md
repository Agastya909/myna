---
frozen: 2201869833546a44f6592482fe45749979e475c2
signed: reviewer
---

6 `[test]` criteria: 6 tests red, 0 `already true`. No row needs the owner.

Every test is red because `scripts/factory-messages.mjs` and `scripts/factory-retros.mjs` are stubs that throw `not built`: each run exits 1 with a stack on stderr and nothing on stdout. Each of the 30 cases fails on that.

To check the tests themselves, they also ran against a throwaway build written from `design.md`, which is not committed. All 30 cases passed against it. Each of these mutations of that build failed at least one test:

- `factory:messages`: compaction summaries kept; `isMeta` lines kept; only the first line per prompt id kept; another session's transcript read; `read` in place of `some` when a transcript is missing; no punctuation normalisation; case-sensitive matching; runs matched within one line only; the quoted words printed; runs of 9 in place of 8; an unreadable file exiting 0.
- `factory:retros`: a tag that is not a name kept; a `started` that is not a date kept; rows sorted by tag alone; an argument accepted.

One mutation survives, on purpose: the fix's merge date in local time in place of UTC. The spec says `<date of C>` and names no time zone, so the fixture's `computed` (09:00 UTC) falls on the same date in UTC and in the run's `TZ=Asia/Kolkata`.

What the builder needs to know:

- **The seam.** Each test runs `node scripts/factory-<name>.mjs [args]` with `spawnSync`, from a temporary git repository with a space in its path, with the caller's `GIT_*`, `INIT_CWD`, `CLAUDE_*` and `FACTORY_*` dropped and `TZ=Asia/Kolkata`. The `factory:messages` runs set `CLAUDE_CONFIG_DIR` to a temporary folder, so the transcripts root is `$CLAUDE_CONFIG_DIR/projects`, and `HOME` to another one, so no run reads a real file under `~/.claude`.
- **The job log** is `factory/state/<id>/log.jsonl` in that repository (its own main checkout), in the hook's line shape: `prompt` lines with `session: hash8(session id)`, `owner` and `prompt: hash16(promptId)`. Transcripts are `<root>/<project folder>/<session id>.jsonl`.
- **AC9's output.** The first non-empty line of stdout is `owner messages: <status>` once trimmed. Then each message's `timestamp`, exactly as the transcript has it (`2026-12-10T09:10:00.000Z`), comes before its text, and the messages come in time order. A list content's `text` item prints as its text. Canary words mark each line that must not print; none may show on stdout or stderr.
- **AC11's output.** On exit 1, the only numbers in stdout and stderr together are the line numbers of the file that hold a run (both lines of a run split across two), with no other digit: no path, no stack. Neither output may hold a canary (`quokkaflux`, `zorbic`) or any 3 words in a row of the quoted message, so the refusal line can't be built from the message's words. An unreadable `<file>` prints one line and exits 1. Exit 0 runs may print anything that holds no canary.
- **AC12 and AC13's rows.** A pattern's row is the one stdout line whose first word (after any leading `|`) is the tag. The test reads every integer of that line in order: `<k>`, `<n>`, then the job ids, so the row must hold no other number. The fix lines are the lines after a row and before the next row; one of them must contain `#40 merged 2026-12-08: before 2 of 2 jobs, after 1 of 2 jobs`, or `#41 merge time unknown`. Each left-out retro is named, by its pack folder, on exactly one line of stdout and stderr together. With no `retro.md`, stdout and stderr together are one line.
- **AC14.** stdout is empty, stderr is one non-empty line, and a snapshot of the checkout, the Claude config folder and home is the same before and after.
- **Read-only checks.** AC10, AC12, AC13 and AC14 compare `snapshot` of `tests/factory-log-fixtures.mjs` before and after the run. AC10 and AC13 make a file unreadable with `chmod 000`, and fail with a clear message when run as root.

## Tests

| AC | Check | Test | Red because |
|---|---|---|---|
| AC1 | [reading] | – | – |
| AC2 | [reading] | – | – |
| AC3 | [reading] | – | – |
| AC4 | [reading] | – | – |
| AC5 | [reading] | – | – |
| AC6 | [reading] | – | – |
| AC7 | [reading] | – | – |
| AC8 | [reading] | – | – |
| AC9 | [test] | `tests/factory-messages.node-test.mjs`, `AC9: prints the job's owner messages and nothing else` | `scripts/factory-messages.mjs` is a stub that throws `not built`: exit 1, no status line, no messages |
| AC10 | [test] | `tests/factory-messages.node-test.mjs`, `AC10: missing and damaged inputs print what they can and write nothing` | the stub throws: exit 1 in each of the 5 cases, no `owner messages: none`, `some` or `read` line |
| AC11 | [test] | `tests/factory-messages.node-test.mjs`, `AC11: the check refuses a quote in every form and never prints it` | the stub throws: exit 1 for the 3 files it must pass, and a stack with other numbers in place of the line numbers for the 6 quotes, and a stack of several lines for the file it can't read |
| AC12 | [test] | `tests/factory-retros.node-test.mjs`, `AC12: one row per pattern with its jobs` | `scripts/factory-retros.mjs` is a stub that throws `not built`: exit 1, no rows |
| AC13 | [test] | `tests/factory-retros.node-test.mjs`, `AC13: a filed fix shows the counts before and after its merge` | the stub throws: exit 1, no rows, no before and after line, no line naming a left-out retro |
| AC14 | [test] | `tests/factory-retros.node-test.mjs`, `AC14: wrong arguments print one line and exit 1` | both stubs throw: exit 1, but a stack of several lines on stderr in place of one usage line |
| AC15 | [reading] | – | – |

## Stubs

- `scripts/factory-messages.mjs`: `throw new Error("not built")`, the whole script
- `scripts/factory-retros.mjs`: `throw new Error("not built")`, the whole script
