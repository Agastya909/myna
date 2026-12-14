## Open

### Q12: What names does the rune app look up?

**Blocking:** no — Q4 settled that the rune app gets its own names; only the values are open, and nothing stores data under them before slice 2.

**Impact:** a name the owner doesn't like stays in the ADR until it is changed — the owner — normal use — one ADR line before slice 9 ships; after the first release the names can't change (`AGENTS.md`, *Compatibility*).

The Tauri app uses the bundle id `com.dhruvsaxena.myna` (`src-tauri/tauri.conf.json` line 5), the data folder `~/Library/Application Support/Myna` and `Myna Dev` for dev builds (`src-tauri/src/lib.rs` line 1709), the models folder `Myna/models` (line 1713), and the Keychain service `com.dhruvsaxena.myna.ai-provider` (`src-tauri/src/ai.rs` line 36).

- (a) Bundle id `com.dhruvsaxena.myna2`. Data folder `~/Library/Application Support/com.dhruvsaxena.myna2`, and `com.dhruvsaxena.myna2.dev` for dev builds, which start empty and copy nothing from any folder. Models in `models/` inside the rune app's data folder, apart from the Tauri app's. Keychain service `com.dhruvsaxena.myna2.ai-provider`. The app's name in `/Applications` is picked in slice 9 (#561).
- (b) The same values with another base name the owner gives.

Recommendation: (a). Every name differs from the Tauri app's, so the two apps share no file and no Keychain item (Q4). The cost is a second download of the speech models.

### Q13: The numbers and severities of the new readability rules

**Blocking:** no — Q6 settled the five rules; these are their numbers and severities, and a change later is one line of `CODE_STANDARDS.md`.

**Impact:** a rule is stricter or looser than the owner wants, so a review blocks too much or too little — the builder — normal use — one line per rule.

- (a) A file limit of 500 lines, not counting its `#[cfg(test)] mod tests`. Severity `must` for the file limit (Q6 a), one owner per piece of state (Q6 b) and typed messages (Q6 e); `should` for logic apart from I/O (Q6 c) and names and comments (Q6 d), which need judgement. The rules R5, R7, R8, R10 and R11, which are about Rust and not about Tauri, also get the paths `crates/**/*.rs` and `app/**/*.rs`.
- (b) Other numbers or severities.

Recommendation: (a). Today 17 of the 49 files in `src-tauri/src/` are over 500 lines. A `must` rule blocks a merge, so it goes only where a reviewer can count or find the charge.

### Q14: Which key source drives hold-to-talk in the rune app?

**Blocking:** no — #553's shared decision keeps the behaviour the same, and only (a) keeps every shortcut that works today.

**Impact:** with (b), a shortcut held on a modifier alone, such as ⌥, stops working — the user — normal use — a rework of the Shortcuts service.

- (a) The one event tap of today (`fnkey.rs`), which hears modifiers held alone. The spike proves that the tap's press and release drive the rune overlay. The spike also records whether rune's `global_shortcut_hold` gives a press and a release, but a failure there alone doesn't stop the job.
- (b) Rune's `global_shortcut_hold`. Carbon-style shortcuts can't catch a modifier held alone (`research/rune.md`, row 4.3).

Recommendation: (a). The Shortcut entry of `GLOSSARY.md` says one event tap hears every press, and voice typing's shortcuts can be modifiers held alone.

### Q15: Does `src-tauri/` join the root Cargo workspace?

**Blocking:** no — this slice creates no workspace; slice 2 does, and the ADR states the rule.

**Impact:** with (b), the Tauri app's build, its lock file and the gate change while both apps exist — the builder — normal use — a move of `Cargo.lock` and the gate's commands.

- (a) No. The root `Cargo.toml` lists `src-tauri` under `exclude`, so the Tauri app builds as it does today until slice 10 (#562) deletes it.
- (b) Yes, as a member.

Recommendation: (a). Q5 keeps the Tauri app working, and (a) changes nothing in how it builds.

## Answered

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
