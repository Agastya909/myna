# Design

Two stages do this job. The proof stage builds and runs the spike, which is the probe of A1 to A8, and records it in `proof.md`. The build stage then writes the documents from the spike's results and from the code. Nothing under `src-tauri/`, `src/`, `tests/` or `scripts/` changes, and no root `Cargo.toml`, `crates/` or `app/` is made ([spec.md](spec.md), AC25).

## Outputs

| Output | Stage | Criteria |
|---|---|---|
| `proof.md`, `exhibits/spike-*.png` | proof | AC16 to AC24 |
| `docs/adr/0007-rewrite-on-rust-and-rune.md` | build | AC1 to AC11 |
| `CODE_STANDARDS.md`, R13 to R17 | build | AC12, AC13 |
| `docs/factory/552-move-ui-to-rune/architecture.html`, `exhibits/architecture-*.png` | build | AC14, AC15 |
| `docs/wiki/product/stories/19-rewrite-on-rune.md`, the stories `README.md`, `docs/wiki/README.md` | build | AC26 |
| `GLOSSARY.md`, `## Rewrite` | build | AC27 |
| `AGENTS.md`, *Compatibility* | build | AC28 |

The report lives in the pack, beside the questions it answers. The ADR and the wiki page link it.

## Proof stage: the spike

### Rules

- All spike files go under `.scratch/probes/552/`. Nothing of the spike is committed, and the prover deletes the folder at the end (AC24).
- The spike opens no file under `~/Library/Application Support/`, calls no Keychain function, and loads no model. It calls one function of each speech crate only so the linker keeps them (A5).
- Each check runs 3 times (AC19, AC21, AC22, AC23).
- A check the prover can't make, for want of Accessibility, Screen Recording or a desktop session, is `unproven`, never `holds`. The prover writes the manual steps for it, and the foreman asks the owner to run them (Q8).
- Every process the spike starts is stopped before the prover returns. `ps` shows none (AC24).

### Steps

1. **Layout (A8).** In `.scratch/probes/552/layout/`, write a root `Cargo.toml` with `[workspace] members = ["crates/*"]` and `exclude = ["src-tauri"]`, one crate under `crates/a/`, and under `src-tauri/` a package with its own `Cargo.toml` and a stub `src/lib.rs`. Run `cargo metadata --format-version 1 --no-deps` and `cargo check` at the root and in `src-tauri/`. Holds when both build and `src-tauri` is not a member.
2. **The package (A4, A5).** In `.scratch/probes/552/rune-spike/`, write a `Cargo.toml` with its own `[workspace]`. It uses:
   - rune as a git dependency of `https://github.com/anomalyco/rune` at the full hash of `7248bfd` (`git ls-remote` or the clone resolves it), and the `[patch.crates-io]` block that rune's README, *Add it*, gives, at the same hash;
   - `transcribe-cpp = { version = "=0.5.2", features = ["metal"] }` and `parakeet-rs` with the version and features of `src-tauri/Cargo.toml`;
   - `objc2 = "0.6"`, `objc2-app-kit` and `objc2-foundation` with the features the spike needs, and `core-graphics` and `core-foundation` as `src-tauri/Cargo.toml` pins them.
   When rune's `rust-toolchain.toml` pins a toolchain, copy it into the spike folder.
3. **Build (A4, A5).** `cargo build`, then `cargo tree -d`. Record the toolchain (`rustc --version`), the command and the decisive output. When the toolchain is not 1.98.1, also run `cargo check --manifest-path src-tauri/Cargo.toml` on it from the worktree, with a 10-minute limit, and record the result.
4. **The spike's program.** `src/main.rs` runs rune with `accessory: true` and has:
   - a pill: an `App::overlay`, non-activating, about 200 by 44 points, with a text and an `on_drag` handler that moves the overlay by the drag's distance;
   - a tray: `App::tray` with an icon and two items, "Show pill" and "Quit";
   - the event tap: a listen-only `CGEventTap` for modifier changes on its own thread with its own run loop, as `src-tauri/src/fnkey.rs` does it. On ⌥ down it calls `AppHandle::update` to show the pill, and on ⌥ up to hide it;
   - `global_shortcut_hold` on ⌃⌥Space, which logs each press and release;
   - a log line on stdout for each drag step, tap event, hold event, tray pick and `view` call: `t=<ms> kind=<drag|tap|hold|tray|view> active=<NSApplication.isActive> front=<bundle id of NSWorkspace.frontmostApplication> x=<pill x> y=<pill y>`.
   Two modes: `auto` posts the mouse and key events itself with `CGEventPost`, and `manual` only logs for 120 s while a person acts.
5. **Run (A1, A2, A3, A6, A7).** Open TextEdit with a new document and its caret in it. Start the spike in `auto` mode in the background with a time limit. For each check, run it 3 times, then take the screenshots with `screencapture -x`:
   - drag the pill 120 points right and 40 down (A1, AC18, AC19);
   - pick "Show pill" in the tray menu, with a screenshot while the menu is open, and check that the Dock has no spike icon (A3, AC20, AC21);
   - hold ⌥ for 1 s, then let go (A6, A7, AC22);
   - hold ⌃⌥Space for 1 s, then let go (A2, AC23).
   A check holds when every one of its log lines has `active=false` and `front=com.apple.TextEdit`, and the pill's place, show or hide follows each action. When rune has no API to move an overlay, A1 is `wrong`.
6. **Record.** Write `proof.md` in its format, with the spike's `src/main.rs` and `Cargo.toml` as code blocks in the entry of A4, so a reader can run them again and can check AC24 from them.
7. **Clean up.** Stop the spike, close the TextEdit document without saving, delete `.scratch/probes/552/`, and check `git status` and `ps`.

## Build stage

### Order

1. Read `proof.md`. Every item `holds` (A2 may be `wrong` while A6 and A7 hold, by Q14). When another item isn't `holds`, stop and report: the job doesn't reach the build stage (Q8).
2. Check the crate map and *State to place* below against the code. A file or piece of state the code has and this page doesn't goes in the ADR, and the build round reports it.
3. Write the ADR.
4. Add R13 to R17 to `CODE_STANDARDS.md`.
5. Write `architecture.html` from the ADR's tables, then take its screenshots.
6. Write the wiki page, its row in the stories `README.md`, and "01 to 19" in `docs/wiki/README.md`.
7. Add the `## Rewrite` group to `GLOSSARY.md`, and the line to `AGENTS.md`.
8. Run `git diff --name-only main...HEAD` and compare it with AC25. Every changed file is under `docs/` or ends in `.md`, so the push to the branch runs no gate (`AGENTS.md`, *Tests*).

### The ADR

`docs/adr/0007-rewrite-on-rust-and-rune.md`, with `status: accepted`, written with `.claude/skills/factory-write/SKILL.md` and `.claude/skills/factory-domain/adr.md`. A title, one paragraph with the context, the decision and why, then these sections:

- **Layout** (AC2): the root workspace, `crates/<name>/`, `app/`, `src-tauri` under `exclude`, and the toolchain from `proof.md`.
- **Crates** (AC3, AC4): the table below, checked against the code.
- **State owners** (AC5): one row per item of *State to place*.
- **Messages** (AC6, AC7): the rules below, and the dictation flow.
- **Rune pin** (AC8): the hash from `proof.md` and the bump rule (Q11).
- **The rune app's names** (AC9): the values of Q12, and how they relate to `AGENTS.md` *Compatibility*.
- **Hold-to-talk** (AC10): the key source of Q14, with the spike's result.
- **Slices** (AC11): the slice table below.
- **Considered options**: one shared `Arc<Mutex<AppState>>` (Q7 b); a new repo (Q9 b); following `dev` (Q11 b); the same bundle id (Q4 b, c); `global_shortcut_hold` alone (Q14 b).
- **Consequences**: the patch block of rune's forks sits in the root `Cargo.toml`; a rune bump is its own change; tests of focus and window level stay manual (`research/rune.md`, row 7.3).

### Crate map

A draft from the files' `//!` headers and their state. A file whose parts go to two crates is in the row of its main part, with a note naming where the rest goes; the ADR keeps those notes. Services are named in context.md's glossary.

| Crate | Job | Service | Uses | Today's files |
|---|---|---|---|---|
| `crates/store` | The database: open, migrations, and every SQL query, by domain | Store | none | `storage.rs`, `trace.rs`, `feedback.rs` |
| `crates/mac` | The real Mac behind each service's port: permissions, notifications, the folder picker, paste, sounds, and the Swift bridge build | none | none | `permissions.rs`, `notify.rs`, `folder.rs` |
| `crates/models` | The catalog, what's installed, the active model per task, downloads | Models | `store` | `models.rs`, `download.rs` |
| `crates/speech` | The runtimes behind `Transcriber` and `Diarizer`, the speech check, Apple Speech, Voz and Who, and the models kept loaded | Speech | `models`, `mac` | `runtime.rs`, `stt.rs`, `vad.rs`, `apple.rs`, `voz.rs`, `who.rs` |
| `crates/shortcuts` | The one event tap and the key state machine | Shortcuts | none | `shortcuts.rs`, `hotkey.rs`, `fnkey.rs` |
| `crates/dictation` | One dictation from start to paste: the Dictation session, dictation chunks, rules cleanup, LLM cleanup, voice typing's settings | Dictation | `speech`, `ai`, `store`, `mac` | `session.rs`, `dictation.rs` (its paste goes to `mac`), `chunks.rs`, `rules.rs`, `cleanup.rs`, `voice.rs` |
| `crates/meeting` | One meeting recording: the Meeting session, capture, calls without the add-on, echo, speakers | Meeting | `speech`, `addon`, `store`, `mac` | `meeting.rs`, `meeting_session.rs`, `calls.rs`, `echo.rs`, `speakers.rs` |
| `crates/addon` | The browser add-on's socket and the add-on protocol | Add-on | `store` | `addon.rs` |
| `crates/ai` | AI providers, Agents, the AI log | AI | `store` | `ai.rs`, `agent.rs`, `ai_log.rs` |
| `crates/notes` | After a recording: Follow-up, Summary, title, transcript cleanup, Chat, folders, Save as Markdown, the read-only answers about meetings | Notes | `ai`, `store`, `mac` | `follow_up.rs`, `summary.rs`, `title.rs`, `transcript.rs`, `chat.rs`, `folders.rs`, `markdown.rs`, `agent_read.rs` |
| `crates/update` | Update mode, Channel, the update state | Update | `store` | `update.rs` |
| `crates/cli` | The `myna` command and `myna mcp`, in their own process on a read-only connection | none | `notes`, `store` | `ability.rs`, `mcp.rs`, `skill.rs`, `cli_link.rs` |
| `app/` | The rune app: setup, the services' start, the router from shortcut actions to service commands, the windows, the pill overlay, the tray, the look | none | every crate, rune | `lib.rs` (its 144 Tauri commands go with the Tauri app), `main.rs`, `pill.rs`, `look.rs` |

That is 49 files. No row "goes with the Tauri app" is needed unless step 2 finds a file with no rune counterpart.

### State to place

Each row is one piece of state the Tauri app holds outside a function. The ADR adds the owner from the crate map. A `static` or `thread_local!` inside `#[cfg(test)]` is not state to place.

| State | Today | Owner in the draft |
|---|---|---|
| The read-write database connection, `Arc<Mutex<Connection>>` | `src-tauri/src/lib.rs:1722` | Store |
| Whether the database opened, `Storage` | `src-tauri/src/lib.rs:64` | Store |
| The dictation being recorded, `recording` | `src-tauri/src/session.rs:325` | Dictation |
| `live`, read by the tap's callback | `src-tauri/src/session.rs:328` | Dictation; Shortcuts keeps its own copy from Dictation's service events |
| The dictation slot's loaded model, `transcriber` | `src-tauri/src/session.rs:330` | Speech |
| Meeting notes' loaded model, `meeting_transcriber` | `src-tauri/src/session.rs:332` | Speech |
| The dictation in its tail, `tail` | `src-tauri/src/session.rs:335` | Dictation |
| Dictations not yet pasted, `writing` | `src-tauri/src/session.rs:337` | Dictation |
| The unload timer's generation, `unload_gen` | `src-tauri/src/session.rs:339` | Speech |
| The speech thread's queue, `speech` | `src-tauri/src/session.rs:345` | Speech |
| The models pinned by dictations, `pins` | `src-tauri/src/session.rs:349` | Speech |
| The last dictation id, `last_id` | `src-tauri/src/session.rs:351` | Dictation |
| The start and stop sounds, `SOUNDS` | `src-tauri/src/session.rs:1351` | `app/` |
| The meeting offered or counting down, `pending` | `src-tauri/src/meeting_session.rs:67` | Meeting |
| Unsaved transcriber picks, `unsaved` | `src-tauri/src/meeting_session.rs:70` | Meeting |
| Notes typed during a recording, `notes` | `src-tauri/src/meeting_session.rs:72` | Meeting |
| The menu bar icon's recording look, `RECORDING` and `SHOWN` | `src-tauri/src/meeting_session.rs:594`, `:596` | `app/` |
| The decoded recording icons, `DECODED` | `src-tauri/src/meeting_session.rs:673` | `app/` |
| The recording in progress, `active` | `src-tauri/src/meeting.rs:793` | Meeting |
| One write-up at a time, `job` | `src-tauri/src/meeting.rs:795` | Meeting |
| The call's mute state, `mirrored` | `src-tauri/src/meeting.rs:800` | Meeting |
| The meeting's mic level, `level` | `src-tauri/src/meeting.rs:802` | Meeting, sent as `Live<T>` |
| Paused, `paused` | `src-tauri/src/meeting.rs:805` | Meeting |
| The call watcher, `Calls` | `src-tauri/src/lib.rs:1044` | Meeting |
| The add-on's connection and listener, `Shared` | `src-tauri/src/addon.rs:215` | Add-on |
| The add-on's clock origin, `T` | `src-tauri/src/addon.rs:469` | Add-on |
| The key state, `state`, and `starting` | `src-tauri/src/shortcuts.rs:322`, `:329` | Shortcuts |
| The shortcuts' clock origin, `START` | `src-tauri/src/shortcuts.rs:470` | Shortcuts |
| The tap, `TAP`, `PORT`, `LOOP`, `INPUT_OK` | `src-tauri/src/fnkey.rs:61`, `:130`, `:132`, `:134` | Shortcuts |
| The loaded speech check, `VAD` | `src-tauri/src/vad.rs:19` | Speech |
| The installed-model cache, `SEEN` | `src-tauri/src/models.rs:176` | Models |
| Downloads in progress, `downloads` | `src-tauri/src/lib.rs:74` | Models |
| The AI log's line counts and listener, `LINES`, `HEARD` | `src-tauri/src/ai_log.rs:397`, `:399` | AI |
| What a thread's AI calls are for, `ENTITY` | `src-tauri/src/ai_log.rs:168` | AI, as a value passed with each call |
| An adapter's last raw reply, `RAW` | `src-tauri/src/ai.rs:116` | AI, as a value returned with each reply |
| The Fix it waiting for the main window, `FIX` | `src-tauri/src/lib.rs:602` | `app/` view state |
| Where the pill's buttons are, `HIT` | `src-tauri/src/pill.rs:113` | `app/` |
| The notification click handler, `CLICKED` | `src-tauri/src/notify.rs:11` | `app/` |
| The update state, `state`, `found`, `bytes`, `last`, `cancel` | `src-tauri/src/update.rs:47` to `:53` | Update |
| The tray menu's items, `VoiceItem`, `MeetItem`, `LastItem`, `CleanItem`, `Recent` | `src-tauri/src/lib.rs:80` to `:115` | `app/` |

### Messages

The ADR states these rules (AC6):

- Each service crate exports `pub enum Command` and `pub enum Event`, and a `start(...)` that spawns the service's thread and returns a `Sender<Command>`.
- The thread loops on its `Receiver<Command>` and owns its state as plain fields, with no lock.
- A command that needs an answer carries its reply channel, for example `Command::List { reply: Sender<Result<Vec<Trace>, Error>> }`.
- Events go out through `Box<dyn Fn(Event) + Send>`, which `app/` gives each service. In `app/` it calls `AppHandle::update`, which applies the event to the view state. Tests give a function that collects the events.
- The audio level and the live chunk text go through rune's `Live<T>`, so they don't rebuild the view.
- A service asks another with that service's `Sender<Command>`, which `app/` hands it at the start.
- The Shortcuts service sends an action event (start dictation, stop, cancel, lock, meeting toggle). The router in `app/` turns it into the Dictation or Meeting service's command.

The dictation flow for AC7, to check against `session.rs` and write in the ADR's words: Shortcuts sends an action event for the press; the router sends Dictation its start command; Dictation opens the mic through its port and sends a started event, which the pill shows and Shortcuts records; dictation chunks go to Speech as transcribe commands and come back as text in replies; the level and the chunk text go out as `Live<T>`; the release becomes a stop command; Dictation runs rules cleanup and LLM cleanup, pastes through its port, sends Store a command to save the trace, and sends a done event; the pill hides.

### Slice table

For AC11, from #553's slices:

| Topic | Slices |
|---|---|
| Empty, loading, error and first-run states of each window | #557 (pill, tray), #558 (onboarding), #559 (main window), #560 (Settings), #561 (update window) |
| A crash partway through a recording or a write | #554 (the database), #555 (a dictation), #556 (a meeting) |
| Data written by an older rune build | #554, and every slice that adds a table, a column or a setting key |
| A second run of the app | #554 (an existing data folder), #557 (the services' start) |
| The rune app's names differ from the Tauri app's, by a test | #554 |

### The readability rules

Draft text, with the numbers and severities of Q13 (a). When the owner picks Q13 (b), change only the numbers and severities. Paths for all five: `crates/**/*.rs`, `app/**/*.rs`. Each `why` links job 552's Q6.

- R13 (Q6 a): A Rust file has at most 500 lines, not counting its `#[cfg(test)] mod tests`. `must`. Why: a reader holds one file in mind at a time, and `session.rs` grew to 5279 lines.
- R14 (Q6 b): Each piece of state has one owner: a field of one service that only its thread changes. Another service or the UI learns it from a service event or a reply, never through a shared lock. `must`. Why: with one owner, the code that changes a value is in one place.
- R15 (Q6 c): Logic is a function of values. The clock, files, the database, the Mac and channels stay in the service's loop or in an adapter behind a trait. `should`. Why: a test then runs the logic with no I/O.
- R16 (Q6 d): A type, function or field has the `GLOSSARY.md` term for what it is. A comment says why, or names its source, and does not say again what the line under it does. `should`. Why: the reader finds the idea by the word the rest of the project uses.
- R17 (Q6 e): The UI and a service talk only through the service's `Command` and `Event` enums, and the UI makes no decision a service owns. `must`. Why: the compiler then checks every message, and each decision has one place.

With Q13 (a), add `crates/**/*.rs` and `app/**/*.rs` to the `- paths:` lines of R5, R7, R8, R10 and R11. R8's `//!` header applies to `.rs` files only.

### The report

`architecture.html`, one file, light, with inline CSS and SVG, no `<script>`, and no URL that loads anything (AC15). Its sections, in order:

1. A lead: what the page shows, the links to the ADR, `questions.md` and `proof.md`, and the rune pin.
2. Crates: one box per crate and `app/`, with an arrow from each crate to each crate it uses. The services have a mark that tells them from crates of pure code.
3. State owners: one box per service and one for `app/`, each listing its state, with today's `file:line` under each item.
4. One dictation: a sequence diagram, with Shortcuts, the router, Dictation, Speech, Store and the pill as lanes, and one arrow per service command or service event of the flow above.
5. The spike: a table of A1 to A8 with each result from `proof.md`.

Screenshots: run `pnpm exec playwright screenshot --browser webkit` on the file's `file://` URL, or Safari with `screencapture -x`, one per diagram section, into `exhibits/` with the names of AC14.

### The wiki page

`docs/wiki/product/stories/19-rewrite-on-rune.md`, in the feature page format of `docs/wiki/README.md`:

- Lead: the rune app replaces the Tauri app, the milestone link, #553, `**Code:** none yet.`
- *How it works today*: the architecture is fixed by ADR 0007 (link); the readability rules R13 to R17 (link `CODE_STANDARDS.md`); the spike results, one line per check, linking `proof.md`; the report (link). No not-filled marker: this is a new page with its content.
- *Requirements*: the Tauri app and its data stay untouched, and nothing is migrated (Q2, Q4); the behaviour stays the same (#553).
- *Decisions*: one item each for Q4, Q7, Q9, Q11 and Q14, with `Why:` and `Why not` from the options in `questions.md`.
- `## Plan (history)`: the slice list of #553.

The stories `README.md` gets row 19, "Rewrite on rune", depends on "none".

### Glossary and AGENTS.md

`GLOSSARY.md`, a new `## Rewrite` group after `## Browser add-on`, in the form of `.claude/skills/factory-domain/glossary.md`, with the meanings in [context.md](context.md#glossary): Service, Service command, Service event, Rune pin, Rune app, Tauri app.

`AGENTS.md` *Compatibility*, after the bullet on the update feed, written with `.claude/skills/factory-write/agents.md`:

```markdown
- **The rune app (`app/`, `crates/`, `docs/adr/0007-rewrite-on-rust-and-rune.md`):** its own bundle id, data folder and Keychain service. It reads nothing the Tauri app stores. These rules hold for each app's own data.
```
