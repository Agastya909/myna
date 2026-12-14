---
id: 569
title: "Factory retro: learn from every job and propose skill changes"
issue: https://github.com/dhruvsaxena1998/myna/issues/569
created: 2026-12-14
---
## Summary

Every factory job, merged or abandoned, ends with a [retro](context.md#glossary): a fresh `factory-retro` agent reads the job's record and writes `retro.md`, with each [miss](context.md#glossary) tagged by a [pattern](context.md#glossary) and at most 3 [proposals](context.md#glossary) for the factory's own skills and agents. `/factory retro <id>` runs it on any finished job, `/factory file <id>` files the proposals the owner picks, `/factory retros` counts each pattern across every retro with its count before and after its [fix](context.md#glossary) merged, and each blocking review finding gets a `missed_by` line. Rules for `CODE_STANDARDS.md`, a retro that changes a skill by itself, the backfill run and #570 to #575 stay out. Low risk, 15 criteria: 6 by test, 9 by reading.

## Problem

Nothing looks back at a finished job. A lesson reaches the skills only when a job hurts enough that the owner complains and someone writes a rule by hand: enrich check 10 after #478, the size check after #472, the one-fault rule after #547 ([Q1](questions.md)). Nobody counts which problems keep coming back, so nobody can tell whether a rule made one stop. The trial-era retro proposed `CODE_STANDARDS.md` rules, up to 15 a job, and the owner dropped all 15 on #478 ([#569](https://github.com/dhruvsaxena1998/myna/issues/569)).

## What changes

- At the end of every merged job, as step 7.4, the foreman runs the retro, pushes the job's `retro.md` to `main` as a docs-only commit, and shows the proposals in its merge report as one non-blocking question whose recommendation is to file the [recurring](context.md#glossary) ones. Nothing waits for the answer ([#569](https://github.com/dhruvsaxena1998/myna/issues/569), [Q5](questions.md)).
- An abandoned job gets a retro too, before its worktree is removed. Its `retro.md` goes to `main` alone in its pack folder ([Q5](questions.md)).
- `retro.md` opens with a lead: the job's cost, its time, the number of misses and of proposals, and whether the owner's messages were read. Then `## Misses` (or `No misses.`), `## Proposals` (at most 3, or `No proposals.`) and `## Went well`. The owner's messages are paraphrased in one line each, never quoted ([#569](https://github.com/dhruvsaxena1998/myna/issues/569), [Q8](questions.md)).
- The owner files proposals with one answer, in the merge report or later with `/factory file <id> P<n>…`. Each filed proposal becomes an issue labelled `ready-for-agent`, and its `retro.md` names the issue. A proposal the owner doesn't file is never asked about again; it comes back only when a later retro sees its pattern, marked recurring ([Q9](questions.md)).
- `/factory retro <id>` runs the retro on a merged or abandoned job, and replaces the job's `retro.md` when there is one ([Q6](questions.md)). Every retro runs in a worktree of its own, made from the newest `main` and removed when it ends ([Q11](questions.md)). A retro that fails leaves the job `done` or `abandoned`, and the owner is told once ([Q7](questions.md)).
- `/factory retros` (`pnpm factory:retros`) prints each pattern with the number of jobs that show it, and, for each filed fix, how many jobs showed it before the fix merged and how many after.
- `pnpm factory:messages <id>` prints the [owner's messages](context.md#glossary) of a job's foreman sessions for the retro agent, and `--check <file>` refuses a `retro.md` that quotes one.
- Each blocking finding in `review-<n>.md` has a `missed_by` line: the stage that should have caught it.
- `config.md` *Models* has a `retro` row: opus, with sonnet allowed ([Q4](questions.md)).

How: [design.md](design.md).

## Must never happen

- **The owner's own words reach a committed `retro.md`.** The repo is public, and the retro reads the owner's messages only to paraphrase them ([#569](https://github.com/dhruvsaxena1998/myna/issues/569)). Class: security. Failure model: the retro agent is a model and can quote. `pnpm factory:messages --check` is the guard: the foreman commits `retro.md` only when the check exits 0, and any other result, a crash included, counts as a failed retro ([Q7](questions.md)): nothing is committed and the owner is told once. The check reads the same messages the agent read; a transcript it can't read gave the agent nothing to quote. Failure states:
  - a run of 8 or more words copied from an owner's message: [AC11](#owner-messages);
  - the same run with its case, punctuation or spacing changed, split across lines, or inside a quote or code block: [AC11](#owner-messages);
  - the check's own output repeats the message text: [AC11](#owner-messages);
  - the check fails, crashes or is not run: [AC3](#the-retro-step);
  - messages of another job in the same session, messages the owner didn't type, or a compaction summary that carries an owner prompt's id, given to the agent: [AC9](#owner-messages).
- **The retro changes a skill, an agent or any file other than `retro.md`, or stops or undoes the merge.** It only proposes ([#569](https://github.com/dhruvsaxena1998/myna/issues/569), [Q7](questions.md)). Class: correctness. Failure states:
  - the agent writes another file: [AC2](#the-retro-file-and-agent), [AC3](#the-retro-step);
  - the agent fails, or returns `fail`: [AC3](#the-retro-step);
  - the push to `main` is rejected because `main` moved: [AC3](#the-retro-step);
  - the push is rejected a second time: [AC3](#the-retro-step);
  - other files are staged or changed in the checkout that commits: [AC3](#the-retro-step);
  - the agent writes a file in the main checkout: [AC3](#the-retro-step);
  - a git or `wt` command of the run fails, or the session ends partway: [AC3](#the-retro-step).
- **A script of this job writes a file.** `factory:messages` and `factory:retros` only read: the transcripts are the owner's local data, and the job log and the packs are records ([#569](https://github.com/dhruvsaxena1998/myna/issues/569) *Decisions taken*: the messages are read locally and nothing is kept; [ADR 0006](../../adr/0006-factory-numbers-from-hooks-and-transcripts.md)). Class: data loss. Failure states:
  - a transcript that is unreadable, damaged or missing: [AC10](#owner-messages);
  - a job log that is missing or has damaged lines: [AC10](#owner-messages);
  - a `retro.md` that is unreadable or has no frontmatter: [AC12](#factory-retros), [AC13](#factory-retros);
  - wrong arguments: [AC14](#factory-retros).

## Acceptance criteria

### The retro file and agent

| AC | Check | Criterion |
|---|---|---|
| AC1 | [reading] | `.claude/skills/factory/formats/retro.md` defines `retro.md`: the frontmatter keys of [design.md](design.md) *retro.md* (`v`, `id`, `ended`, `started`, `owner_messages`, `patterns`, `proposals`), with `patterns` and `proposals` each one line of JSON; the frontmatter is the source, and the agent writes the sections from the same list ([Q14](questions.md)). Then a lead with the job's cost and time from its ledger (or `no ledger`), the number of misses and of proposals, and whether the owner's messages were read in full, in part or not at all; `## Misses`, one `###` entry per miss with its pattern, what happened, its cost, the stage that should have caught it (one of `interview`, `spec writing`, `spec review`, `proof`, `tests`, `build`, `review` or `none`), and its evidence as pack links, or the line `No misses.`; `## Proposals`, at most 3, each with the file and the change, what it saves, the jobs that show the pattern, `recurring` when another job's retro lists the pattern, and its `filed` line, or the line `No proposals.`; and `## Went well`, or `Nothing to note.`. It lists the 15 pattern tags of [#569](https://github.com/dhruvsaxena1998/myna/issues/569) with one line each, and says that only a filed improvement issue adds a tag. `format.md` *Pack* has a `retro.md` row. |
| AC2 | [reading] | `.claude/agents/factory-retro.md` tells the agent to read every pack file that exists, the trial-era `trial-<n>.md`, `verify.md` and `events.md` included; the ledger; the job log; the output of `pnpm factory:retros`; and the output of `pnpm factory:messages <id>`. It tags each miss with one pattern tag, ranks proposals by the cost they would save times the number of jobs that show the pattern, writes at most 3, writes `No proposals.` when nothing is worth a change, paraphrases each owner message it uses in one line, and writes no file but the job's `retro.md`. It proposes changes only to the factory's own skills and agents (files under `.claude/skills/factory*/` and `.claude/agents/factory-*.md`, [Q15](questions.md)), never a `CODE_STANDARDS.md` rule. It returns a receipt whose `counts` are `<m> misses, <p> proposals, <r> recurring`. |

### The retro step

| AC | Check | Criterion |
|---|---|---|
| AC3 | [reading] | `stages/7-merge.md` has step 7.4, the retro, after the check of `main` and before `wt remove`, with the steps of [design.md](design.md) *The retro run* ([Q11](questions.md)): fetch `origin` and make the retro's own worktree `factory/<id>-retro` at `origin/main`, first removing one an earlier run left; start `factory-retro` on the `retro` model; check that the retro's worktree has no change but the job's `retro.md` (untracked files listed one by one), and that the main checkout's `git status` is the same as before the agent ran; run `pnpm factory:messages <id> --check <retro.md>`; commit only that file, fetch and rebase on `origin/main`, and push it to `main` with no force; when the push is rejected, fetch, rebase and push once more. The retro fails when any of its steps fails: a git or `wt` command, the agent, a changed file, the check exiting other than 0, or the second push. Then the foreman commits nothing, goes on to the next step, and tells the owner once in its report that the retro failed, at which step, and that `/factory retro <id>` runs it again ([Q7](questions.md)). Whatever the result, the retro's worktree is removed with force, its branch included, so nothing of the run stays. The job's later steps run whatever the retro's result. |
| AC4 | [reading] | After step 7.4, the merge report shows the retro's proposals as one non-blocking question, in the form of `SKILL.md` *How to show a question*: one option per proposal, plus "file none", with the recommendation to file the recurring ones, labelled not blocking, and the impact `💥 a recurring problem stays unfixed until a later retro shows it again — the owner — normal use — one later issue`. No `waiting` is set for it. With `No proposals.`, the report says so in one line and asks nothing. The steps after 7.4 are renumbered, and every reference to them (`SKILL.md` *Abandoning*) names the new numbers. |
| AC5 | [reading] | `SKILL.md` *Abandoning* runs *The retro run* before `wt remove`, so the abandoned job's `retro.md` reaches `main` alone in its pack folder ([Q5](questions.md)). |
| AC6 | [reading] | `SKILL.md` *Commands* has `/factory retro <id>`, `/factory retros` and `/factory file <id> P<n>…`, and the `argument-hint` names all three. `/factory retro <id>` runs *The retro run* on a merged job, one whose `<pack>/spec.md` is on `origin/main`, and on an abandoned job, one whose `state.md` says `abandoned` or whose `retro.md` on `origin/main` says `ended: abandoned` ([Q12](questions.md)). Otherwise it prints one line that the job is not finished and runs nothing. It replaces an existing `retro.md` ([Q6](questions.md)) and keeps each proposal of that file that has `filed: #<n>`. `/factory retros` runs `pnpm factory:retros` and shows its output. |
| AC7 | [reading] | When the owner answers the proposals question in the merge session, or types `/factory file <id> P<n>…` in a later one, the foreman files each picked proposal through tracker *File a proposal*, a new row of `trackers/github.md` ([Q13](questions.md)). It first searches for an issue whose body holds the marker `Retro: #<id> P<n>`, and uses that issue when there is one. Otherwise it creates one in the milestone that `config.md` *Retro* names, labelled `ready-for-agent`, with the change, the evidence, the job ids, the pattern tag and the marker in its body. Then it sets `filed` on each proposal that has its issue, in the frontmatter and the `- filed:` line in one edit, and pushes `retro.md` to `main` as *The retro run* pushes, in a retro worktree of its own. When a create or the push fails, it tells the owner once which proposals have an issue, and that the same `/factory file` command finishes the rest; running it again creates no issue twice. A proposal the owner doesn't pick, or doesn't answer, is never asked about again ([Q9](questions.md)). |
| AC8 | [reading] | `.claude/factory/config.md` *Models* has the row `\| retro \| opus \| opus, sonnet \|` ([Q4](questions.md)), and a `## Retro` section holds `retro_milestone: Factory improvements`, which *Local overrides* can replace like any key. `formats/review.md` gives each blocking finding a `- missed_by:` line after `- ruling:`, with one of `interview`, `spec writing`, `spec review`, `proof`, `tests` or `none`, and `stages/5-review.md` *Record* says the foreman sets it when it rules the finding blocking. |

### Owner messages

| AC | Check | Criterion |
|---|---|---|
| AC9 | [test] | Given a job log whose `prompt` lines carry `owner: true` for prompts P1 and P3 and `owner: false` for P2, another job's log with a prompt P4 of the same session, and a transcripts root with the session's transcript in one project folder and another session's transcript in another, where P3 has two typed lines and a line with `isCompactSummary: true` that carries P1's prompt id comes before P1's typed line ([Q21](questions.md)), `pnpm factory:messages <id>` exits 0 and prints the status line `owner messages: read`, then the text of P1 and of both lines of P3, in time order, each with its time. It prints nothing of P2, P4, the compaction summary, a tool result, a line marked `isMeta`, or the other session. The transcript is found by the hash of its file name, in any project folder under the transcripts root. Proved by: tests/factory-messages.node-test.mjs, AC9: prints the job's owner messages and nothing else. |
| AC10 | [test] | With no job log, or no transcript for any of the job's sessions, the command prints `owner messages: none` and exits 0. When some sessions' transcripts are found and others are not, or a transcript can't be read, it prints `owner messages: some` and the messages it could read. A damaged line in the log or a transcript is skipped. In each case, a snapshot of the transcripts root, the factory state folder and the checkout is the same before and after. Proved by: tests/factory-messages.node-test.mjs, AC10: missing and damaged inputs print what they can and write nothing. |
| AC11 | [test] | `pnpm factory:messages <id> --check <file>` exits 1 when `<file>` holds a run of 8 or more words of an owner message, in each of these cases: copied as it is, in another case, with its punctuation or spacing changed, split across two lines, and inside a `>` quote or a code block. It exits 0 for a file that holds no such run, for a message of fewer than 8 words, and when there are no owner messages. On exit 1 it prints only the line numbers of `<file>` that hold a run, never the words: a canary in an owner message shows nowhere on stdout or stderr. A `<file>` it can't read exits 1. Proved by: tests/factory-messages.node-test.mjs, AC11: the check refuses a quote in every form and never prints it. |

### Factory retros

| AC | Check | Criterion |
|---|---|---|
| AC12 | [test] | Given retros in `docs/factory/10-a/`, `docs/factory/20-b/` and `docs/factory/30-c/` with `patterns` of `["patch-loop","rubber-stamp"]`, `["patch-loop"]` and `["rubber-stamp","size-late"]`, `pnpm factory:retros` exits 0 and prints one row per pattern, most jobs first, then by tag: `patch-loop` with 2 of 3 jobs (10, 20), `rubber-stamp` with 2 of 3 jobs (10, 30), `size-late` with 1 of 3 jobs (30). A snapshot of the checkout is the same before and after. Proved by: tests/factory-retros.node-test.mjs, AC12: one row per pattern with its jobs. |
| AC13 | [test] | A proposal with pattern `patch-loop` and `filed: 40`, where `docs/factory/40-fix/ledger.md` has `computed` C, adds a line under the `patch-loop` row: `#40 merged <date of C>: before <k> of <n> jobs, after <k'> of <n'> jobs`, where a job counts before when its retro's `started` is before C, and after otherwise. With no ledger for the fix, the line says `#40 merge time unknown` ([Q17](questions.md)). A `retro.md` that can't be read (no frontmatter, no `patterns`, a `patterns` that is not a JSON list, a `started` that is not a date) is left out and one line names its pack folder; the others print. A tag that is not a name is dropped. With no `retro.md`, it prints one line and exits 0. A canary in a retro's body or in a bad tag shows nowhere in the output. Proved by: tests/factory-retros.node-test.mjs, AC13: a filed fix shows the counts before and after its merge. |
| AC14 | [test] | `pnpm factory:retros` with any argument, and `pnpm factory:messages` with no id, an id that is not a number or an unknown argument, print one usage line to stderr, write nothing and exit 1. Proved by: tests/factory-retros.node-test.mjs, AC14: wrong arguments print one line and exit 1. |

### Docs

| AC | Check | Criterion |
|---|---|---|
| AC15 | [reading] | `package.json` has `factory:retros` and `factory:messages`; `GLOSSARY.md` has **Retro** under `## Factory`; `docs/adr/0008-factory-retro-paraphrases-owner-messages.md` holds the decision of [context.md](context.md#new-adr) *New ADR*; the wiki pages of [context.md](context.md#wiki-pages) say what this job changes. |

## Out of scope

- The backfill run on 472, 478, 483, 505, 518, 545, 547, 565 and 569: the foreman runs `/factory retro <id>` on each after the merge, one docs commit each ([Q18](questions.md), [Q10](questions.md)).
- Rules for `CODE_STANDARDS.md`; a retro that changes a skill by itself; the changes of #570 to #575; a dashboard or a chart ([Q1](questions.md)).
- Logging the retro's own tokens and cost. The retro runs after the ledger, and `/factory retro <id>` claims no job. Run in a session that claims another job, the retro agent's tokens count toward that job's log, as any subagent of that session does ([Q19](questions.md)).
- Resuming a job whose session ended during step 7 after the merge: as today. The retro's worktree it leaves is removed by the next retro run of that job ([Q11](questions.md)).
- Reading issue states from GitHub in `factory:retros`: it reads the checkout only, as `factory:ledgers` does.
- A second ask about a proposal the owner didn't answer ([Q9](questions.md)).

## Risk

No row of `.claude/skills/factory-review/risk.md` matches. The change adds skill and agent text, a pack format, two dev scripts that only read, their tests, `package.json` entries, a glossary entry and wiki lines. It touches no stored data of the app, no IPC and no frontend state. Tier: low.

## Assumptions

- A1: The job log's `session` value is the first 8 hex of the SHA-256 of the session id, and a foreman transcript is `<transcripts root>/<project folder>/<session id>.jsonl`, so the hash of a transcript's file name without `.jsonl` finds it in any project folder, the main checkout's or a worktree's. probe needed: for a job log of #565 or #569, hash each `~/.claude/projects/*/*.jsonl` file name with `hash8` of `scripts/factory-state.mjs` and check that each `session` of the log matches one file.
- A2: In a transcript, the owner's typed messages are the lines of `type: "user"` with no `isMeta: true` and no `isCompactSummary: true`, whose `message.content` is a string or a list with no `tool_result`, and whose `promptId` hashed with `hash16` is the `prompt` of a `prompt` line of the job log with `owner: true`. One prompt id can carry several typed lines, and each is kept. The hook sets `owner` and `prompt` from the same event (.claude/hooks/factory-log.mjs:15, 46-47). settled: [proof.md](proof.md) A2: every `owner: true` prompt of the five job logs matches only typed lines; the one model-written line that passed the old rule was a compaction summary (`isCompactSummary`), and 8 of 693 prompt ids carry more than one typed line ([Q21](questions.md)).
- A3: A subagent the foreman starts can run `pnpm factory:messages <id>`, which reads under `~/.claude/projects/`, with no permission prompt that blocks it. probe needed: start a subagent that runs a script reading one file there, and check that it runs with no prompt.
- A4: A push to `main` that changes only files under `docs/` skips the gate, when the checkout knows the remote's `main` (the run fetches and rebases right before each push). settled: .githooks/pre-push:13-18
- A5: The packs of the backfill (trial era up to #518: `trial-<n>.md`, `verify.md`, `events.md`, no ledger, no review) hold enough for a retro, which reads whatever pack files exist. probe needed: list the files of each of the 8 packs of Q3 and check that each has `questions.md` and a build or trial record.
- A6: `mainCheckout` finds the main checkout from any worktree, so `factory:messages` reads the job log from any checkout. settled: scripts/factory-state.mjs:22-28
- A7: A fix job's ledger `computed` is minutes before its merge, because step 7 runs the ledger right before the merge, so AC13 uses it as the merge time. settled: .claude/skills/factory/stages/7-merge.md:10-19
- A8: `pnpm test:unit` runs every `tests/*.node-test.mjs`, so the gate runs the new test files with no change to the gate. settled: package.json:16
- A9: The transcripts root is `~/.claude/projects`, or `$CLAUDE_CONFIG_DIR/projects` when that variable is set. probe needed: check where this machine's Claude Code writes the foreman's transcript, with and without `CLAUDE_CONFIG_DIR`.
- A10: A quote check on runs of 8 words or more catches a quote that matters, and doesn't refuse a fair paraphrase. 8 is this spec's default, not the owner's; it is one constant in `scripts/factory-messages.mjs`. probe needed: after the build, run `--check` on two hand-written paraphrases of real owner messages and check that it exits 0, and on one copied sentence and check that it exits 1.
- A11: `wt switch --create` takes `--base` and `--no-cd`, and `wt remove` takes `-f` (a dirty worktree) and `-D` (an unmerged branch). settled: `wt switch --help`, `wt remove --help`.
- A12: `wt switch --create factory/<id>-retro --base origin/main` makes the worktree at the remote-tracking `origin/main`. probe needed: in a scratch repo, run it after a fetch that moves `origin/main` past local `main`, and check the new worktree's `HEAD`.
- A13: The milestone `Factory improvements` of `retro_milestone` exists on GitHub. settled: `gh api 'repos/dhruvsaxena1998/myna/milestones?state=all&per_page=100'` lists it as open; without `per_page=100` the first 30 leave it out ([proof.md](proof.md), [Q21](questions.md)).
- A14: An abandoned job's pack is on `origin/factory/<id>-<slug>`, because the foreman pushes the job branch after every step. settled: .claude/skills/factory/SKILL.md:37
