# 7. Merge

Part of the [factory skill](../SKILL.md). Its *Every step*, *Receipts* and *After a compaction* rules apply here.

On `approve`, or straight from step 6 for an auto-merge tier:

1. Run the gate once more in the worktree (`main` may have moved: rebase first if it did). If the checks of this run that came from a local *Gate* row differ from those the PR body names (step 6.2), add this run's line `gate rows from config.local.md: <checks>` (or `gate rows from config.local.md: none`) to the PR as a comment (`gh pr comment <pr>`) before merging.
   - When a check of this gate run fails, do not run `gh pr merge`. Leave the PR open and go to step 4 (Build) with the failing check's name and its output as the blocking charge (*A failing gate at step 6.1 or 7.1*).

**The ledger, between 7.1 and 7.2.** Run it only after the gate of 7.1 passes, or after 7.1 when a job that changes no code skips the gate. A job that comes back to step 7 runs it again. *Abandoning* runs no ledger.

- In the worktree, run `pnpm factory:ledger <id>` with the Bash tool's default time limit. It takes a few seconds and writes `ledger.md` in the pack ([formats/ledger.md](../formats/ledger.md)).
- **Exit 0:** commit `ledger.md` with the trailer `Factory-Stage: pr`, push it with `git push --force-with-lease origin <branch>` (7.1 may have rebased the branch, and a plain push of the rebased history is rejected), keep the full hash of the pushed commit as `<sha>`, then go to 7.2.
- **Any other exit code** (1, a signal, the Bash tool's time limit): stage, commit, push and delete nothing, and go on to 7.2. In your next message, tell the owner once the line the script printed, or the exit code when it printed none, and that the merge carries no ledger, or an earlier run's when the branch holds one. Its `head` marks an earlier ledger stale when the branch moved past it.
- **The commit or the push fails or is rejected:** go on to 7.2 anyway. In your next message, tell the owner once that the merge carries no ledger, or an earlier run's when the remote branch holds one.

2. Merge, and check it merged with `gh pr view <pr> --json state`:
   - When the ledger step pushed a ledger commit: `gh pr merge <pr> --squash --delete-branch --match-head-commit <sha>`. GitHub updates a PR's head a few seconds after a push, and the flag makes a merge of the older head fail instead of leaving the ledger out with no error. When it fails, run `gh pr view <pr> --json state` first: when the state is `MERGED`, the merge landed, so run nothing more. Otherwise wait until `gh pr view <pr> --json headRefOid` gives `<sha>`, for up to about 10 s, and run the same command once more. When that fails too, check `state` again in the same way, then run `gh pr merge <pr> --squash --delete-branch`, and tell the owner once, in your next message, that the merge may not carry the new ledger.
   - When the ledger step pushed nothing: `gh pr merge <pr> --squash --delete-branch`.
3. **Check `main`:** jobs merged one after another can break `main` together even when each passed alone. In the job's worktree (its build cache is warm): `git fetch origin && git checkout --detach origin/main`, then run the gate: the merged gate, as in every other gate run. If it fails, create a `needs-triage` issue (tracker *Create*) naming this PR and the PRs merged since this branch was cut, with the failing output and, when a check of that run came from a local *Gate* row (replaced or added, failing or not), the line `gate rows from config.local.md: <checks>` naming those checks only; with no such check, leave the line out. Then write `factory/state/main.md` in the main checkout with `broken: true`, the issue link and the time. If it passes and `main.md` says broken, set `broken: false`.
4. **The retro:** run *The retro run* below on this job, as `merged`. Whatever its result, go on to 7.5. In your report at the end of step 7, show the proposals question (*The proposals question*), or the line that the retro failed.
5. From the main checkout: `wt remove factory/<id>-<slug> -y --reap --foreground`.
6. `state.md` stage `done` and `waiting: null`.
7. **Suggest the next job:** end your report with `/factory <next>`, where `<next>` is the lowest-numbered open issue in this job's milestone (tracker *Backlog*) labelled `ready-for-agent`, not `in-factory`, not the milestone's parent issue (its spec or map), and with every issue under its *Blocked by* closed. Pick an issue labelled `priority: low` only when no other issue qualifies. Name its title beside it. If the milestone has none, say so and suggest the oldest such issue from the whole backlog, or nothing if there is none.
**A failing gate at step 6.1 or 7.1.** The build round this starts counts toward `max_rounds`. When the rounds are used up, set `waiting: rounds-exhausted` with the failing check as the open charge. Otherwise the job goes through step 5 (review) and step 6 again, so a medium or high job waits for `/factory approve` again. A job that changes no code skips the gate here too, as at every gate run (*Jobs that change no code*).

**A changed answer.** From the start of the first build round until the merge, when the owner changes an answer in `questions.md`: record it (*Every step*, *Questions*), and update `spec.md` when the answer changes a criterion. When the change touches a criterion, start `factory-test-writer` with the change first, then sign off and freeze again (step 3c). Then go to step 4 with a blocking charge that has `spec-change: yes` and names the question, the old answer and the new one. Set no `waiting: spec-change` for it: the owner has ruled. The build round this starts counts toward `max_rounds`; when the rounds are used up, set `waiting: rounds-exhausted` with the change as the open charge. Otherwise the job goes through step 5 and step 6 again.

Done when: the PR shows `MERGED`, `main` passed the gate (or the breakage is filed), the retro ran (or its failure is reported), the worktree is gone, the job is `done`, and the next job is suggested.

## The retro run

One procedure for step 7.4, *Abandoning* and `/factory retro <id>` (factory skill). Every retro runs in a worktree of its own, `<rt>`, made from the newest `origin/main` and removed when it ends, whatever the job's worktree holds. `<main>` is the main checkout and `<pack>` is `docs/factory/<id>-<slug>`.

1. **The worktree.** `git -C <main> fetch origin`. When `wt list` shows `factory/<id>-retro`, an earlier run was stopped: remove it as in step 8. Then, from `<main>`: `wt switch --create factory/<id>-retro --base origin/main --no-cd -y`.
2. **The agent.** Note the output of `git -C <main> status --porcelain --untracked-files=all`. Start `factory-retro` on the `retro` model of `state.md` `models`, or, for an older job with none, the *Default* of the merged config's `retro` row. Its brief: `<rt>`, `<pack>`, the id, `merged` or `abandoned`, and for an abandoned job its remote branch `factory/<id>-<slug>`. A receipt other than `pass` fails the retro.
3. **Only `retro.md` changed.** `git -C <rt> status --porcelain --untracked-files=all` lists only `<pack>/retro.md`, and `git -C <main> status --porcelain --untracked-files=all` is the output noted in step 2. Anything else fails the retro.
4. **No quote.** In `<rt>`: `pnpm factory:messages <id> --check <pack>/retro.md` exits 0. Any other result, a crash included, fails the retro.
5. **Commit and push.** `git -C <rt> add -- <pack>/retro.md && git -C <rt> commit -m "Factory #<id>: retro" -- <pack>/retro.md`, then `git -C <rt> fetch origin && git -C <rt> rebase origin/main && git -C <rt> push origin HEAD:main`. No `--force`, no `--no-verify`. The pre-push hook skips the gate for a push of `docs/` files only when it knows the remote's `main`, which the fetch just before the push gives it.
6. **A rejected push:** fetch, rebase on `origin/main` and push once more. A second rejection fails the retro.
7. **A failed retro:** any step above that fails, a git or `wt` command included. Commit nothing more (step 8 throws the worktree away), and go on with the job's next step. In your report, one line: the retro of #<id> failed, at which step, and `/factory retro <id>` runs it again. When step 3 failed because the main checkout's status changed, say so: a file made there while the agent ran is enough, and a rerun fixes it. The job stays `done` or `abandoned`.
8. **The end, whatever the result:** from `<main>`, `wt remove factory/<id>-retro -y -f -D --reap --foreground`, so nothing of the run stays and the next run can make the branch again.

**The proposals question.** After a retro that passed, show its proposals as one question in the form of *How to show a question* (factory skill): `❓ **Which proposals should become issues?** (not blocking)`, one option per proposal (`P1: <change>`, with `recurring` where it is), the option "file none", the line `💥 a recurring problem stays unfixed until a later retro shows it again — the owner — normal use — one later issue`, and `➡️` the recommendation to file the recurring ones. Say that `/factory file <id> P<n>…` files them later. With `No proposals.`, say so in one line and ask nothing. Set no `waiting` and write nothing in `questions.md`: the job is over, and nothing waits for the answer. A proposal the owner doesn't pick, or doesn't answer, is never asked about again.

## Filing proposals

When the owner picks proposals in answer to the proposals question, or types `/factory file <id> P<n>…`:

1. **Check.** `git -C <main> fetch origin`. With no `<pack>/retro.md` on `origin/main`, or a `P<n>` its frontmatter `proposals` doesn't hold, print one line that says so, file nothing and make no worktree.
2. **The issues first.** For each picked proposal, tracker *File a proposal*, with the milestone `retro_milestone` of the merged config. Read the change, file, evidence and pattern from the proposal's section of `retro.md` on `origin/main`.
3. **Then one edit.** In a retro worktree made as in step 1 of *The retro run*, set `filed` on each proposal that has its issue, in the frontmatter and its `- filed: #<n>` line, in one edit of `<pack>/retro.md`.
4. **Then the push.** Steps 3, 5, 6 and 8 of *The retro run*: no agent and no quote check, since the file's text was checked and you add only numbers. In step 3, check only `<rt>`'s status: no main-checkout status was noted.

This order means `main` never names an issue that doesn't exist, and a rerun finds an issue it made by its marker. When a create or the push fails, tell the owner once which proposals have an issue, with links, and that the same `/factory file` command finishes the rest.
