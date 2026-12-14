## Open

### Q3: Slice into tickets?

**Blocking:** yes — the goal has many outcomes that ship on their own, touches every feature, and needs groundwork first.

**Impact:** one job this size cannot be built, reviewed and merged in one round — the owner — normal use — high: a wrong first slice puts code before the architecture.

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

### Q4: Where does the new app keep its data?

**Blocking:** yes — stored data, and `AGENTS.md` *Compatibility* applies to whatever shares the old folder.

**Impact:** if the new app writes into the old app's folder, the installed Tauri Myna can break on that data — the owner — after one fault — medium: moving the folder later needs a migration.

- (a) A new bundle id and a new data folder. The old app and its data stay untouched; nothing is migrated.
- (b) The same bundle id and folder, starting from an empty database.
- (c) The same folder, and the new app reads the old data.

Recommendation: (a). A fresh install then needs no compatibility work, and both apps can run side by side while the rewrite is in progress.

## Answered

### Q2: Do installed users need their data moved?

**Answer:** No. The rewrite ships as a new version that needs a fresh install, so migrations get little attention. (user)

### Q1: The goal, in my words

**Answer:** Replace Tauri and Svelte with rune, so the UI and the logic are both Rust, and restructure the backend Rust as well. The ideas and the logic stay the same; the code is reworked for readability and maintainability. Architecture comes first: the crate and module layout, who owns which state, how the UI gets events from recording, transcription and storage, and the readability rules, recorded as an ADR and in `CODE_STANDARDS.md`, before any component is written. The work is a milestone with one task per slice. (user)

The owner picked reading (b): the backend is reworked too, not only the Tauri layer.
