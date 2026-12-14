## Open

## Answered

### Q12: Coverage topics for slice 1

**Answer:** None apply to the app: this job changes no product code. The empty, loading, error and first-run states, a crash partway, older data and a second run belong to the slices that build each window and service; the ADR names who owns each. The spike is throwaway and needs only to show the three behaviours. No new app state or moment is created. (foreman, recorded from Q5)

### Q11: How is rune pinned?

**Answer:** (a) Pin one commit of rune's `dev` branch; each bump is its own change and runs the spike checks again. Recommendation taken. (user)

- (a) Pin one commit of rune's `dev` branch in `Cargo.toml`. A bump is its own change, and it runs the spike checks again before it merges.
- (b) Follow `dev` and update often.

Recommendation: (a). Rune has no releases and no API promise (`research/rune.md`).

### Q10: How do you review the architecture?

**Answer:** (a) The ADR plus an HTML report with diagrams; the PR waits for `/factory approve`. Recommendation taken. (user)

- (a) The job writes the ADR and also an HTML report with diagrams of the crates, the state owners and the message flow. The PR waits for `/factory approve`.
- (b) The ADR alone.

Recommendation: (a). You asked for a detailed HTML plan before big changes, and this is the biggest one yet.

### Q9: Where does the new code live while both apps exist?

**Answer:** (a) This repo: a root Cargo workspace, new crates under `crates/`, the new app under `app/`, beside `src-tauri/` and `src/` until slice 10. Recommendation taken. (user)

- (a) In this repo: a Cargo workspace at the root, with the new crates under `crates/` and the new app under `app/`, beside `src-tauri/` and `src/` until slice 10 deletes them.
- (b) A new repo.

Recommendation: (a). One repo keeps the factory, the issues and the history together.

### Q8: What if the spike shows rune can't do something Myna needs?

**Answer:** (a) The job stops at the proof stage and reports what failed; the owner picks the next step. Recommendation taken. (user)

- (a) The job stops at the proof stage and reports what failed. The owner then picks: wait for a rune fix, work around it, or keep Tauri and do only the backend rework (slices 2 to 4).
- (b) The builder works around the gap inside the spike.

Recommendation: (a). The spike exists to find this out before any real code depends on rune.

### Q7: How do the UI and the backend share state?

**Answer:** (a) Each backend service owns its state on its own thread or task; the UI sends typed commands and gets typed events over channels. Recommendation taken. (user)

- (a) Each backend service (recording, transcription, meetings, storage, AI) runs on its own thread or task and owns its state. The UI sends it typed commands and gets typed events back over channels. The UI keeps its own view state and updates it from the events.
- (b) One shared `Arc<Mutex<AppState>>` that the UI and the services both read and write.
- (c) The ADR lays out both with their costs, and the owner picks when reviewing it.

Recommendation: (a). It gives each piece of state one owner, it fits rune's `view(&State)` and `AppHandle::update`, and tests can drive a service with no UI.

### Q6: What made the code unreadable?

**Answer:** All five: (a) files too big, (b) state shared and locked from many places, (c) logic, I/O and UI glue mixed, (d) names and comments that don't say what the code does, (e) the Svelte side repeats backend logic and uses string-named commands and events. Recommendation taken. (user)

Pick all that apply, and add your own:

- (a) Files too big: `session.rs` is 5279 lines, `meeting.rs` 3772, `lib.rs` 2090.
- (b) State is shared and locked from many places, so it is hard to tell who changes what.
- (c) Logic, I/O and UI glue are mixed in the same functions.
- (d) Names and comments don't say what the code does.
- (e) The Svelte side repeats backend logic and talks to it through many string-named commands and events.

Recommendation: all five. They are what I saw in the code; the rules then set a file size limit, one owner per piece of state, pure logic apart from I/O, and typed messages instead of named commands.

### Q5: The goal, in my words (slice 1)

**Answer:** Yes, as written: the ADR, the readability rules in `CODE_STANDARDS.md` and a throwaway spike of the pill, the tray and hold-to-talk on the pinned rune commit. No product code changes. (user)

This job builds slice 1 only: an ADR that settles the crate layout, which code owns which state, how backend work sends events to the UI and gets commands from it, and how rune is pinned; readability rules added to `CODE_STANDARDS.md`; and a throwaway spike, run on the pinned rune commit, that shows the pill as a non-activating overlay that can be dragged, the tray icon and its menu, and hold-to-talk. The spike code is deleted; its results and screenshots stay in the pack. No product code changes, and the Tauri app keeps working.

### Q4: Where does the new app keep its data?

**Answer:** (a) A new bundle id and a new data folder. The old app and its data stay untouched; nothing is migrated. Recommendation taken. (user)

- (a) A new bundle id and a new data folder. The old app and its data stay untouched; nothing is migrated.
- (b) The same bundle id and folder, starting from an empty database.
- (c) The same folder, and the new app reads the old data.

Recommendation: (a). A fresh install then needs no compatibility work, and both apps can run side by side while the rewrite is in progress.

### Q3: Slice into tickets?

**Answer:** (a) These slices, in the milestone "Rewrite: Rust and rune" (parent #553, slices #554 to #562); this job builds slice 1. Recommendation taken. (user)

The milestone is "Rewrite: Rust and rune". Slices, in order:

1. Architecture and spike. An ADR for the crate layout, state ownership, the backend-to-UI event flow and the rune pin; new readability rules in `CODE_STANDARDS.md`; a throwaway spike that runs the pill, the tray and hold-to-talk on the pinned rune commit. Risk medium. Blocked by nothing.
2. Core crates. The new workspace, and storage and settings moved behind it, with tests and no UI. Blocked by 1.
3. Dictation pipeline. Capture, transcription and paste, reworked into the core crates. Blocked by 2.
4. Meeting pipeline. Meeting capture, sessions, summary and AI, reworked. Blocked by 2.
5. App shell on rune. Tray, shortcuts, no Dock icon, and the pill wired to dictation. Blocked by 3.
6. Onboarding window. Blocked by 5.
7. Main window. History, meetings, notes and chat. Blocked by 4 and 5.
8. Settings window. Blocked by 5.
9. Updates and release. `rune-update`, bundling, signing, the feed and `release.sh`. Blocked by 5.
10. Remove Tauri and Svelte. Delete the old app, and move the gate and the tests to the new one. Blocked by 6, 7, 8 and 9.

- (a) These slices; this job builds slice 1.
- (b) A change to them: merge, split or reorder.
- (c) One job after all.

Recommendation: (a). Slice 1 answers the rune risks in `research/rune.md` before any code depends on rune.

### Q2: Do installed users need their data moved?

**Answer:** No. The rewrite ships as a new version that needs a fresh install, so migrations get little attention. (user)

### Q1: The goal, in my words

**Answer:** Replace Tauri and Svelte with rune, so the UI and the logic are both Rust, and restructure the backend Rust as well. The ideas and the logic stay the same; the code is reworked for readability and maintainability. Architecture comes first: the crate and module layout, who owns which state, how the UI gets events from recording, transcription and storage, and the readability rules, recorded as an ADR and in `CODE_STANDARDS.md`, before any component is written. The work is a milestone with one task per slice. (user)

The owner picked reading (b): the backend is reworked too, not only the Tauri layer.
