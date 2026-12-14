## Open

### Q5: The goal, in my words (slice 1)

**Blocking:** yes — the goal of this job changed when the owner approved slices.

**Impact:** the spec covers the wrong slice — the owner — normal use — high.

This job builds slice 1 only: an ADR that settles the crate layout, which code owns which state, how backend work sends events to the UI and gets commands from it, and how rune is pinned; readability rules added to `CODE_STANDARDS.md`; and a throwaway spike, run on the pinned rune commit, that shows the pill as a non-activating overlay that can be dragged, the tray icon and its menu, and hold-to-talk. The spike code is deleted; its results and screenshots stay in the pack. No product code changes, and the Tauri app keeps working.

### Q6: What made the code unreadable?

**Blocking:** yes — the readability rules and the crate layout come from this answer.

**Impact:** the rules fix problems the owner doesn't have and miss the ones they do — the owner — normal use — medium: rules change later, but slices 2 to 10 are built on them.

Pick all that apply, and add your own:

- (a) Files too big: `session.rs` is 5279 lines, `meeting.rs` 3772, `lib.rs` 2090.
- (b) State is shared and locked from many places, so it is hard to tell who changes what.
- (c) Logic, I/O and UI glue are mixed in the same functions.
- (d) Names and comments don't say what the code does.
- (e) The Svelte side repeats backend logic and talks to it through many string-named commands and events.

Recommendation: all five. They are what I saw in the code; the rules then set a file size limit, one owner per piece of state, pure logic apart from I/O, and typed messages instead of named commands.

### Q7: How do the UI and the backend share state?

**Blocking:** yes — this is the main decision of the ADR; every later slice follows it.

**Impact:** a wrong model means rework in every slice — the builder — normal use — high.

- (a) Each backend service (recording, transcription, meetings, storage, AI) runs on its own thread or task and owns its state. The UI sends it typed commands and gets typed events back over channels. The UI keeps its own view state and updates it from the events.
- (b) One shared `Arc<Mutex<AppState>>` that the UI and the services both read and write.
- (c) The ADR lays out both with their costs, and the owner picks when reviewing it.

Recommendation: (a). It gives each piece of state one owner, it fits rune's `view(&State)` and `AppHandle::update`, and tests can drive a service with no UI.

### Q8: What if the spike shows rune can't do something Myna needs?

**Blocking:** yes — it decides whether the milestone continues.

**Impact:** the milestone goes on with a framework that can't draw the pill — the owner — after one fault — high.

- (a) The job stops at the proof stage and reports what failed. The owner then picks: wait for a rune fix, work around it, or keep Tauri and do only the backend rework (slices 2 to 4).
- (b) The builder works around the gap inside the spike.

Recommendation: (a). The spike exists to find this out before any real code depends on rune.

### Q9: Where does the new code live while both apps exist?

**Blocking:** no — the builder can take the recommendation, and moving folders later is cheap.

**Impact:** a confusing repo layout during the rewrite — the builder — normal use — low.

- (a) In this repo: a Cargo workspace at the root, with the new crates under `crates/` and the new app under `app/`, beside `src-tauri/` and `src/` until slice 10 deletes them.
- (b) A new repo.

Recommendation: (a). One repo keeps the factory, the issues and the history together.

### Q10: How do you review the architecture?

**Blocking:** no — it changes how the result is shown, not what is decided.

**Impact:** the owner signs off an ADR without seeing the whole picture — the owner — normal use — low.

- (a) The job writes the ADR and also an HTML report with diagrams of the crates, the state owners and the message flow. The PR waits for `/factory approve`.
- (b) The ADR alone.

Recommendation: (a). You asked for a detailed HTML plan before big changes, and this is the biggest one yet.

### Q11: How is rune pinned?

**Blocking:** no — the builder can take the recommendation, and the policy can change later.

**Impact:** a rune update breaks the pill without anyone noticing — the owner — after one fault — medium.

- (a) Pin one commit of rune's `dev` branch in `Cargo.toml`. A bump is its own change, and it runs the spike checks again before it merges.
- (b) Follow `dev` and update often.

Recommendation: (a). Rune has no releases and no API promise (`research/rune.md`).

## Answered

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
