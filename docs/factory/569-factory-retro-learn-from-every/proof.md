Run 2: 1 probe and 6 carried, all 7 hold, 0 wrong, 0 unproven. Nothing needs the owner: with the rule of Q21, A2 now holds for every job log there is.

## Run 2

### A1: The job log's `session` is `hash8` of the session id, and a transcript is found by the `hash8` of its file name in any project folder

**Result:** holds (carried from Run 1, unchanged)

### A2: The owner's typed messages are the transcript lines of `type: "user"`, not `isMeta`, not `isCompactSummary`, with no `tool_result`, whose `hash16(promptId)` is an `owner: true` prompt of the job log, each one kept

**Result:** holds

The spec now marks A2 `settled` on Run 1, but Run 1's result was `wrong` and the rule changed (Q21), so this run probed the new rule.

- Probe: a scratch copy of design.md *`pnpm factory:messages`* steps 2 to 4 as they are now: the `owner: true` prompts and their sessions from the job log, each transcript found by `hash8` of its file name, every line that passes the rule kept, a line seen twice dropped by its `uuid`. Counts only; no text was printed. Run twice.
- Command: `node .scratch/probes/A2/rule2.mjs <main checkout>/factory/state 517 547 552 565 569`
- Output, both runs the same: `517 ownerPrompts 5 matched 5`, `547 14 matched 14`, `552 4 matched 4`, `565 3 matched 3`, `569 3 matched 3`. For each log: `none: 0`, `multi: 0`, `taggedKept: 0` (no kept line starts with a tag, so no task notification), `dupUuid: 0`, and `compactExcluded: 0` (no compaction summary carries an owner prompt id of these logs). Every owner prompt finds exactly one typed line.

The cases the change is for (a summary before the typed line, several typed lines on one prompt id) aren't in these five logs; Run 1 found them in other transcripts, and AC9's test builds both.

### A3: A subagent the foreman starts can run a `pnpm` script that reads under `~/.claude/projects/` with no permission prompt

**Result:** holds (carried from Run 1, unchanged)

### A5: Each pack of the backfill has `questions.md` and a build or trial record

**Result:** holds (carried from Run 1, unchanged)

### A9: The transcripts root is `~/.claude/projects`, or `$CLAUDE_CONFIG_DIR/projects` when that variable is set

**Result:** holds (carried from Run 1, unchanged)

### A10: A quote check on runs of 8 words catches a copied sentence and lets a fair paraphrase through

**Result:** holds (carried from Run 1, unchanged)

### A12: `wt switch --create factory/<id>-retro --base origin/main` makes the worktree at the remote-tracking `origin/main`

**Result:** holds (carried from Run 1, unchanged)

The changed settled item A13 was run as the spec writes it: `gh api 'repos/dhruvsaxena1998/myna/milestones?state=all&per_page=100'` lists `Factory improvements open`; without the query the API returns 30 milestones and none of them is it. The other settled items didn't change.


## Run 1

### A1: The job log's `session` is `hash8` of the session id, and a transcript is found by the `hash8` of its file name in any project folder

**Result:** holds

- Probe: a script that hashed the name of each of the 147 `~/.claude/projects/*/*.jsonl` files with `hash8` of `scripts/factory-state.mjs`, and matched each `session` of the job logs of #547, #552, #565 and #569 against them (#545 has no log).
- Command: `node .scratch/probes/A1/probe.mjs 545 547 552 565 569`
- Output: `547 7e6ab080 matches 1`, `552 bbd1f9ec matches 1`, `565 7e6ab080 matches 1`, `569 c93f4c16 matches 1`, `545 no log`. Each session matches exactly one file, all in the main checkout's project folder.

### A2: The owner's typed message is the one transcript line of `type: "user"`, not `isMeta`, with no `tool_result`, whose `hash16(promptId)` is an `owner: true` prompt of the job log

**Result:** wrong

- Probe 1: for every job log there is (#517, #547, #552, #565, #569), match each `prompt` line to the transcript lines of that shape. Counts and line kinds only; no text was printed.
- Command: `node .scratch/probes/A2/probe.mjs 517 547 552 565 569`
- Output: owner prompts 4, 14, 4, 3, 2: each matches exactly one line, all plain typed text (`trueMulti: 0`, `trueNone: 0`). Of the `owner: false` prompts, matches are task notifications (5 in #547, 3 in #565) and one plain line in #565.
- Probe 2: the plain line under an `owner: false` prompt of #565, by its keys only.
- Command: `node .scratch/probes/A2/odd.mjs 565`
- Output: the line has `isCompactSummary` and `isVisibleInTranscriptOnly`, its content is a string of 11618 characters, and it starts with no tag. It is the summary Claude Code writes when it compacts a session, and it carries the promptId of the prompt that set off the compaction.
- Probe 3: in all 147 transcripts, the prompt ids that both a compact summary and a typed line carry, and which comes first.
- Command: `node .scratch/probes/A2/compact.mjs`
- Output: `compactSummaryLines: 30, promptIdsWithPlainAndCompact: 13, plainFirst: 12, compactFirst: 1`. In the one case, the summary (20412 characters) comes 63 minutes before the first typed line of that prompt id.
- Probe 4: in all 147 transcripts, prompt ids that carry more than one distinct typed line (summaries and tagged lines left out).
- Command: `node .scratch/probes/A2/reuse.mjs`
- Output: `promptIdsWithPlainLine: 693, promptIdsWithMoreThanOnePlainLine: 8`. Seven ids carry 2 distinct texts and one carries 11, typed over 49 minutes in one `claude-desktop` session (versions 2.1.332 to 2.1.346, `cli`, `sdk-cli` and `claude-desktop`).

What is true instead: the rule holds for every owner prompt of the five job logs there are, and no `owner: false` prompt matches a line the owner typed. But in general:

- a line with `isCompactSummary: true` passes the rule (type `user`, no `isMeta`, string content), and can carry an owner prompt's promptId and come before the typed line. "Keep the first such line per prompt hash" (design.md, *`pnpm factory:messages`* step 4) then gives the agent the summary the model wrote, as if the owner typed it;
- one promptId can carry several distinct typed lines, so keeping the first drops the others. The agent doesn't see them, but the status still says `read`.

The rule would hold with two changes: leave out lines with `isCompactSummary: true`, and keep every matching line, not only the first per prompt hash. A line can be left out by its `uuid` when it appears twice. This touches AC9 (it prints nothing the owner didn't type), the *Must never happen* item "The owner's own words reach a committed `retro.md`" in its failure state "messages the owner didn't type, given to the agent", and design.md *`pnpm factory:messages`* steps 4 and 5.

### A3: A subagent the foreman starts can run a `pnpm` script that reads under `~/.claude/projects/` with no permission prompt

**Result:** holds

- Probe: this proof agent is a subagent the foreman started. It ran, through `pnpm`, a script that reads one transcript under `~/.claude/projects/` (`.claude/settings.json` allows `Bash(pnpm:*)`).
- Command: `pnpm exec node .scratch/probes/A3/read.mjs`
- Output: `read 44 lines of one transcript`, `exit 0`, no permission prompt.

### A5: Each pack of the backfill has `questions.md` and a build or trial record

**Result:** holds

- Probe: list each pack's files (the 8 jobs of Q3; Q18 adds #569 itself).
- Command: `for p in 472 478 483 505 518 545 547 565; do ls docs/factory/$p-*; done`
- Output: all 8 have `questions.md`, `spec.md`, `design.md`, `context.md` and `build.md`. 472, 478 and 505 have `trial-<n>.md` (3, 9 and 7 of them), `verify.md` and `events.md`. 483, 518, 545, 547 and 565 have `review-<n>.md` and `proof.md`. Only 547 and 565 have `ledger.md`. So 483 and 518 are already in the review era, not the trial era, which the retro's "read whatever pack files exist" covers.

### A9: The transcripts root is `~/.claude/projects`, or `$CLAUDE_CONFIG_DIR/projects` when that variable is set

**Result:** holds

- Probe 1, without the variable: `CLAUDE_CONFIG_DIR` is unset on this machine, and A1 found the foreman transcripts of #547 to #569 under `~/.claude/projects/<project folder>/`.
- Command: `echo "CCD=${CLAUDE_CONFIG_DIR:-unset}"`, then the A1 probe.
- Output: `CCD=unset`; 4 of 4 sessions matched a file under `~/.claude/projects`.
- Probe 2, with the variable: `claude -p` in a scratch git folder with `CLAUDE_CONFIG_DIR` set to a scratch folder (Claude Code 2.1.346).
- Command: `CLAUDE_CONFIG_DIR=<probe>/cfg claude -p "Reply with the single word ok." --max-turns 1`, then `find <probe>/cfg/projects -name '*.jsonl'` and `find ~/.claude/projects -name '*.jsonl' -newer <probe>/cfg`.
- Output: `Not logged in · Please run /login` (the scratch folder has no login), yet the run wrote `<probe>/cfg/projects/-Users-…-scratch-probes-A9-work/<session id>.jsonl` (24 lines, `user` and `assistant` among its types), and no new transcript under `~/.claude/projects`.

### A10: A quote check on runs of 8 words catches a copied sentence and lets a fair paraphrase through

**Result:** holds

- Probe: the script doesn't exist yet, so a scratch copy of design.md *`pnpm factory:messages`* step 7 (lower case, every run of characters that is not a letter or a digit becomes one space, runs of 8 words, line numbers only). The owner messages came from the logs of #517, #547, #552, #565 and #569 (27 messages, 6 of them 8 words or longer), went to a scratch folder and were deleted after. Two retro-like files paraphrase three real owner messages in one line each. A third file holds one sentence of a message, case changed, punctuation added and split over two `>` quote lines. Each file was run twice.
- Command: `node check.mjs <file> msgs/*.txt` for `para1.md`, `para2.md` and `copied.md`.
- Output: `para1.md` gives `no quote`, exit 0, both runs. `para2.md` gives `no quote`, exit 0, both runs. `copied.md` gives `retro quotes the owner at line 3, 4`, exit 1, both runs.
- Command: the same check on each of the 313 `docs/factory/*/*.md` files, as prose that cites packs.
- Output: `pack files 313, refused 0`.

The built `scripts/factory-messages.mjs` is a new implementation, and its own test (AC11) proves it. This probe proves only the threshold of 8 words.

### A12: `wt switch --create factory/<id>-retro --base origin/main` makes the worktree at the remote-tracking `origin/main`

**Result:** holds

- Probe: a scratch bare remote and two clones. The second clone pushed a commit, then the first fetched, so `origin/main` was one commit past local `main`. wt v0.83.0.
- Command: `git fetch -q origin && wt switch --create factory/1-retro --base origin/main --no-cd -y`, then `git -C <new worktree> rev-parse --short HEAD`.
- Output: `local main 834d0bd origin/main edf1841`, `✓ Created branch factory/1-retro from origin/main`, `new HEAD edf1841`, and no upstream for the branch.
- Also run: a dirty worktree with an unmerged commit, removed with `wt remove factory/1-retro -y -f -D --reap --foreground`. Output: `✓ Removed factory/1-retro worktree (--force) & branch (--force-delete)`. Making the branch again with the same command then worked. wt keeps a local ref `refs/wt-backup/factory/<id>-retro` of the deleted branch. It never reaches the remote, and it doesn't stop the next run.

The settled items were read at their `file:line` and say what the spec says: A4 (`.githooks/pre-push:13-18`), A6 (`scripts/factory-state.mjs:22-28`), A7 (`stages/7-merge.md:10-19`), A8 (`package.json:16`), A11 (`wt switch --help`, `wt remove --help`), A14 (`SKILL.md:37`). For A13, `gh api repos/…/milestones` returns only the first 30 milestones and leaves out `Factory improvements`. With `?state=all&per_page=100` it is listed as `open`.
