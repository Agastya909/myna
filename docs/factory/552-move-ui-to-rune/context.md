# Context

## Decisions and ADRs

- [questions.md](questions.md) Q5: the confirmed goal of this slice, which narrows Q1. Q2 and Q4: a fresh install with its own names, and nothing migrated. Q6: the five causes the new rules answer. Q7: services own their state and talk by typed messages. Q8: a failed spike check stops the job at proof. Q9: one repo, `crates/` and `app/` beside the Tauri app. Q10: the ADR plus an HTML report, and the PR waits for `/factory approve`. Q11: one pinned `dev` commit. Q12 to Q15: the names, the rules' numbers, the key source and the workspace's `exclude`, open with recommendations.
- [#553](https://github.com/dhruvsaxena1998/myna/issues/553) *Shared decisions*: the behaviour stays the same, a fresh install, new names, and every later slice follows this ADR. Its slice list is the ADR's slice table.
- [research/rune.md](research/rune.md): what rune has, row by row, its top risks, and the rev `7248bfd` the spike pins.
- [`docs/adr/0005-speech-to-text-on-transcribe-cpp.md`](../../adr/0005-speech-to-text-on-transcribe-cpp.md): two crates that link their own ggml can't share a binary. The spike checks that rune's forks and transcribe.cpp link together (A5).
- [`docs/adr/0006-dictation-transcribes-in-chunks-while-it-records.md`](../../adr/0006-dictation-transcribes-in-chunks-while-it-records.md): the speech thread and the pinned models that the Speech service takes over.
- [`docs/adr/0004-software-factory.md`](../../adr/0004-software-factory.md): the proof stage that runs the spike, and the approval a medium job waits for.
- [`AGENTS.md`](../../../AGENTS.md), *Compatibility*: the rules for what Myna stores. The rune app has its own names (Q4), so the rules apply to each app's own data, and this job adds one line saying so. *Tests*: a change under `docs/` or ending in `.md` runs no gate.
- [`CODE_STANDARDS.md`](../../../CODE_STANDARDS.md): the form of a rule and its ids. R1 to R4, R6, R9 and R12 are about Tauri and Svelte and stay until slice 10.

## Glossary terms from `GLOSSARY.md`

- **Dictation session** and **Meeting session**: the parts the Dictation and Meeting services run. A service is not a session.
- **Shortcut**: one event tap hears every press, and voice typing's shortcuts can be modifiers held alone, which is why Q14 recommends the tap.
- **Event** (the job log's) and **Add-on event**: the new term Service event keeps apart from both.
- **Dictation chunk**, **Tail**, **Rules cleanup**, **LLM cleanup**, **Follow-up**, **Trace**, **AI log**: the names the crate map and the dictation flow use.

## Code

- [`src-tauri/src/lib.rs`](../../../src-tauri/src/lib.rs): `run` at lines 1697 to 1896, where every managed state, the data folder (line 1709), the models folder (line 1713) and the tray menu are made; the 144 commands it registers.
- [`src-tauri/src/session.rs`](../../../src-tauri/src/session.rs): the Dictation session, 5279 lines, and its `World` port (line 67); its fields at lines 318 to 351 are most of *State to place*.
- [`src-tauri/src/meeting_session.rs`](../../../src-tauri/src/meeting_session.rs), [`meeting.rs`](../../../src-tauri/src/meeting.rs): the Meeting session and the recorder, with their own locks and statics.
- [`src-tauri/src/fnkey.rs`](../../../src-tauri/src/fnkey.rs), [`shortcuts.rs`](../../../src-tauri/src/shortcuts.rs), [`hotkey.rs`](../../../src-tauri/src/hotkey.rs): the event tap and the key state machine the spike copies for A6.
- [`src-tauri/src/pill.rs`](../../../src-tauri/src/pill.rs): how the Tauri pill avoids taking focus today; the spike proves the rune overlay does it while dragged.
- [`src-tauri/src/ai.rs`](../../../src-tauri/src/ai.rs) line 36: the Keychain service the rune app must not share.
- [`src-tauri/tauri.conf.json`](../../../src-tauri/tauri.conf.json) line 5: the bundle id the rune app must not share; its five windows.
- [`src-tauri/Cargo.toml`](../../../src-tauri/Cargo.toml): the versions and features of `transcribe-cpp`, `parakeet-rs` and `objc2` the spike uses for A5.
- Every other file in `src-tauri/src/`: its `//!` header is the source of its row in the crate map.

## New ADR

- The rewrite on Rust and rune: a root Cargo workspace with `crates/` and `app/` beside the Tauri app, which stays out of it; each service owns its state on its own thread and talks only by typed service commands and service events, which reach the rune UI through `AppHandle::update`; rune pinned at one `dev` commit, bumped as a change of its own; its own bundle id, data folder and Keychain service. Chosen over one shared state behind a lock, a new repo, following `dev`, and the Tauri app's names (Q4, Q7, Q9, Q11, Q14, Q15).

## Wiki pages

- new page: `docs/wiki/product/stories/19-rewrite-on-rune.md`: the feature page of the milestone "Rewrite: Rust and rune": the ADR, the readability rules, the spike's results, and the decisions of Q4, Q7, Q9, Q11 and Q14. Its row in `docs/wiki/product/stories/README.md`, and "01 to 19" in `docs/wiki/README.md`.

## Glossary

| Word | Meaning |
|---|---|
| Service | One part of the rune app's backend that runs on its own thread and owns its state: Store, Models, Speech, Shortcuts, Dictation, Meeting, Add-on, AI, Notes or Update. Other parts reach it only through its service commands and service events. Not a **Dictation session** or **Meeting session**, which the Dictation and Meeting services run. New in `GLOSSARY.md`. |
| Service command | A typed message, a variant of a service's `Command` enum, that the UI or another service sends the service to have it act or answer. Not a Tauri command. New in `GLOSSARY.md`. |
| Service event | A typed message, a variant of a service's `Event` enum, that a service sends to say what changed. Not an **Event** of the job log, and not an **Add-on event**. New in `GLOSSARY.md`. |
| Rune pin | The one commit of rune's `dev` branch the rune app builds on, with rune's forked crates at the same commit. New in `GLOSSARY.md`. |
| Rune app | Myna rebuilt on rune, in `app/` and `crates/`, with its own bundle id, data folder and Keychain service. New in `GLOSSARY.md`. |
| Tauri app | Myna as it ships today, in `src-tauri/` and `src/`, until slice 10 (#562) deletes it. New in `GLOSSARY.md`. |
| Spike | Throwaway code that proves what rune can do before real code depends on it. This job's spike is the proof stage's probe, and it is never committed. Pack only. |
| Owner | The one service, or `app/`, that holds and changes a piece of state. Pack only. |
