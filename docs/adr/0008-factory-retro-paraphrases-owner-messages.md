---
status: accepted
---

# The factory retro reads the owner's messages and commits only paraphrases

A job's retro needs what the owner corrected, and only the owner's messages hold that. The repo is public, and the job log keeps no text (ADR 0006). So `pnpm factory:messages <id>` reads the messages from the local Claude Code transcripts at the retro only, through the hashes of the job log, and keeps nothing. The retro agent paraphrases each message it uses in one line. Before the commit, `pnpm factory:messages <id> --check` refuses a `retro.md` that holds a run of 8 words of one message, and the foreman commits nothing when the check fails ([#569](https://github.com/dhruvsaxena1998/myna/issues/569), [Q1, Q8](../factory/569-factory-retro-learn-from-every/questions.md)).

## Considered options

- **Leave the owner's messages out:** owner corrections are a pattern the retro must count, and the pack doesn't record most of them.
- **Store the messages, or a summary of them, in the job log:** the log keeps numbers and hashes only (ADR 0006), and a stored copy would outlive the retro that needed it.

## Consequences

- The quote check guards against a model's slip. It does not prove a paraphrase: a run of 7 copied words passes. The 8 is one constant in `scripts/factory-messages.mjs`.
- A retro on a machine without the transcripts works from the pack, the ledger and the job log, and its lead says the owner's messages were not read ([Q8](../factory/569-factory-retro-learn-from-every/questions.md)).
