---
id: 552
title: Move the UI from Tauri and Svelte to rune
issue: https://github.com/dhruvsaxena1998/myna/issues/552
created: 2026-12-14
---
## Summary

Slice 1 of the milestone "Rewrite: Rust and rune" (#553) fixes the architecture before any product code is written. It adds ADR 0007, five readability rules in `CODE_STANDARDS.md`, an HTML report with diagrams, and a [spike](context.md#glossary) on the [rune pin](context.md#glossary) that proves the pill, the tray and hold-to-talk. The spike runs in the proof stage and is never committed. No product code changes, and the [Tauri app](context.md#glossary) keeps working. Tier medium, 28 criteria: 25 by reading, 3 by screenshot.

## Problem

The owner and a review found the Svelte and Rust code close to unmaintainable ([Q6](questions.md)). Files are too big (`session.rs` is 5279 lines), state is locked from many places, logic and I/O are mixed, names don't say what the code does, and the Svelte side repeats backend logic over 144 string-named commands. The webview has caused bugs (#552). The owner wants the UI and the logic both in Rust on rune, with the backend reworked as well ([Q1](questions.md)). Rune is pre-release, has no API promise, and nothing in its repo proves a draggable pill that never takes focus ([research/rune.md](research/rune.md), *Top risks*). The later slices (#554 to #562) need one architecture to follow, and proof that rune can do what Myna needs before any code depends on it ([Q5](questions.md), [Q8](questions.md)).

## What changes

- `docs/adr/0007-rewrite-on-rust-and-rune.md` records the layout of the [rune app](context.md#glossary), the crate of each of today's backend files, the [service](context.md#glossary) that owns each piece of state, the [service commands](context.md#glossary) and [service events](context.md#glossary) between the services and the UI, the rune pin, the rune app's own names, and which later slice owns which states.
- `docs/factory/552-move-ui-to-rune/architecture.html` shows the crates, the state owners and the message flow of one dictation as diagrams. It opens in a browser with no network.
- `CODE_STANDARDS.md` has five new rules, R13 to R17, one for each cause of [Q6](questions.md).
- `proof.md` records the spike: the rune pin it built on, the build beside today's speech crates, the pill dragged without taking focus, the tray icon and menu, and hold-to-talk. Its screenshots are in `exhibits/`.
- A new feature page for the milestone, a `## Rewrite` group in `GLOSSARY.md`, and one line in `AGENTS.md` *Compatibility*.
- Nothing under `src-tauri/`, `src/`, `tests/` or `scripts/` changes. A spike check that fails or can't be decided stops the job at proof ([Q8](questions.md)).

How: [design.md](design.md).

## Must never happen

- **The Tauri app changes.** No product code changes in this slice, and the Tauri app keeps working ([Q5](questions.md)). Class: correctness. Failure states:
  - a spike file committed on the branch, or left in the worktree: [AC24](#the-spike), [AC25](#what-the-merge-changes);
  - a root `Cargo.toml`, a `rust-toolchain.toml`, or a `crates/` or `app/` folder in the merge, which changes how cargo builds `src-tauri/`: [AC25](#what-the-merge-changes);
  - the spike opens the Tauri app's data folder, its models folder or its Keychain items: [AC24](#the-spike);
  - a probe process left running after the proof: [AC24](#the-spike).
- **A later slice builds on a rune that can't do what Myna needs.** The spike decides it now, and any doubt stops the job ([Q8](questions.md)). Class: correctness. Failure states:
  - a check that can't run for want of a permission, counted as a pass: [AC19](#the-spike), [AC21](#the-spike), [AC22](#the-spike);
  - a check that passes once by chance: [AC19](#the-spike), [AC21](#the-spike), [AC22](#the-spike);
  - the spike built on another rune commit than the one the ADR pins: [AC8](#the-adr), [AC16](#the-spike);
  - rune builds alone but not beside transcribe.cpp and `parakeet-rs`: [AC17](#the-spike);
  - the pill takes focus while it is dragged: [AC19](#the-spike).
- **A piece of state has no owner, or two.** Each piece of state has one service that owns it ([Q7](questions.md), [Q6](questions.md) b). Class: correctness. Failure states:
  - a static, lock or managed value of today's code missing from the ADR's owner table: [AC5](#the-adr);
  - a piece of state two services write, or an `Arc<Mutex<_>>` across a service's edge: [AC5](#the-adr);
  - the UI keeps a decision a service owns: [AC6](#the-adr), [AC12](#readability-rules).
- **The rune app reads or writes the Tauri app's data.** The rune app has its own names, and nothing is migrated ([Q4](questions.md), [Q2](questions.md)). Class: correctness here, because this job stores nothing; the ADR gives slice 2 (#554) the test. Failure states:
  - a data folder, models folder or Keychain service the two apps share: [AC9](#the-adr);
  - a dev build that copies the Tauri app's data folder, as `storage::seed` does today: [AC9](#the-adr).

## Acceptance criteria

### The ADR

| AC | Check | Criterion |
|---|---|---|
| AC1 | [reading] | `docs/adr/0007-rewrite-on-rust-and-rune.md` exists with `status: accepted` in its frontmatter. Its first paragraph states the context, the decision and why. It links [questions.md](questions.md) Q4, Q7, Q9, Q11, Q14 and Q15, [research/rune.md](research/rune.md), [proof.md](proof.md) and [architecture.html](architecture.html). |
| AC2 | [reading] | The ADR states the layout: a root Cargo workspace with its members under `crates/` and `app/`, and `src-tauri` under the workspace's `exclude` ([Q15](questions.md)). `src-tauri/` and `src/` stay until slice 10 (#562) deletes them, and no slice before it changes how the Tauri app builds ([Q9](questions.md)). |
| AC3 | [reading] | The ADR's crate table has one row per crate: its name, its job in one line, the service it runs or "none" for a crate of pure code, the crates it may use, and today's files it takes. Each of the 49 `.rs` files in `src-tauri/src/` is named in exactly one row; Tauri glue that has no place in the rune app is in a row "goes with the Tauri app". |
| AC4 | [reading] | The ADR states the direction of use: `app/` uses the crates, and no crate under `crates/` uses `app/` or rune, so a test drives every service with no UI ([Q7](questions.md)). |
| AC5 | [reading] | The ADR's owner table has one row per piece of state in [design.md](design.md) *State to place*, with where it lives today (`file:line`) and the one service that owns it. No piece of state has two owners, and no `Arc<Mutex<_>>` is shared between two services or between a service and the UI. |
| AC6 | [reading] | The ADR states how services and the UI talk: each service crate exports one `Command` enum and one `Event` enum; a service command reaches the service's thread over a channel; a command that needs an answer carries its own reply channel; a service event reaches the rune UI through a sink that calls `AppHandle::update`, and the audio level and live chunk text go through rune's `Live<T>`; one service asks another only with service commands; no command or event is named by a string. The UI keeps only view state and does no work a service owns. |
| AC7 | [reading] | The ADR gives one dictation, from the key press to the paste and the pill hiding, as the ordered list of service commands and service events between the Shortcuts, Dictation, Speech and Store services and the pill. |
| AC8 | [reading] | The ADR names the rune pin as the full 40-character hash of the `dev` commit the spike built on (the hash in [proof.md](proof.md)). It says the hash goes in the workspace's `[workspace.dependencies]`, that the `[patch.crates-io]` forks use the same commit, that a bump is a change of its own, and that a bump runs the spike checks again before it merges ([Q11](questions.md)). It names the Rust toolchain the spike built with. |
| AC9 | [reading] | The ADR names the rune app's bundle id, data folder, dev data folder, models folder and Keychain service, as [Q12](questions.md) settles them. Each differs from the Tauri app's. The dev data folder starts empty and copies nothing. The ADR says the rune app reads and writes nothing of the Tauri app's, that the rules of `AGENTS.md` *Compatibility* apply to the rune app's own data from its first release, and that slice 2 (#554) adds a test that the rune app's paths and Keychain service differ from the Tauri app's ([Q4](questions.md), [Q2](questions.md)). |
| AC10 | [reading] | The ADR says hold-to-talk in the rune app comes from the key source [Q14](questions.md) settles, with the reason, and links the spike's result for it in [proof.md](proof.md). |
| AC11 | [reading] | The ADR's slice table names, for each of these topics, the slices from #554 to #562 that own it: the empty, loading, error and first-run states of each window; a crash partway through a recording or a write; data written by an older rune build; and a second run of the app. |

### Readability rules

| AC | Check | Criterion |
|---|---|---|
| AC12 | [reading] | `CODE_STANDARDS.md` has five new rules under `## Rules`, R13 to R17, one for each of [Q6](questions.md) (a) to (e) in that order: a file size limit, one owner per piece of state, logic apart from I/O, names and comments that say what the code does, and typed messages with no logic repeated in the UI. Each rule has the file's form (`### R<n>`, `- severity:`, `- paths:` with `crates/**/*.rs` and `app/**/*.rs`, `- why:` in one sentence) and the number and severity [Q13](questions.md) settles. |
| AC13 | [reading] | The change adds at most 30 lines to `CODE_STANDARDS.md`. The text of R1 to R12 is as it was, except the `- paths:` lines [Q13](questions.md) extends. No new rule says what rustfmt or clippy already checks. |

### The report

| AC | Check | Criterion |
|---|---|---|
| AC14 | [screenshot] | `architecture.html` open in WebKit (Safari, or Playwright's WebKit), light, as three screenshots in `exhibits/`: the crates and which uses which (`architecture-crates-light.png`), the state owners (`architecture-owners-light.png`), and the message flow of one dictation (`architecture-flow-light.png`). |
| AC15 | [reading] | `architecture.html` is one file with its CSS and SVG inline, no `<script>`, and no URL it loads. Every crate, service and owner in the ADR's tables is in its diagrams, and its diagrams show nothing the ADR doesn't. |

### The spike

| AC | Check | Criterion |
|---|---|---|
| AC16 | [reading] | [proof.md](proof.md) records the full hash of the rune `dev` commit the spike built on, the Rust toolchain, the build command and its output: the spike built with rune and its `[patch.crates-io]` forks on this Mac (A4). |
| AC17 | [reading] | [proof.md](proof.md) records that one spike package, using rune, `transcribe-cpp` `=0.5.2` with `metal`, `parakeet-rs` `0.4.4` with today's features and `objc2` `0.6`, builds and links, with the output of `cargo tree -d` (A5). |
| AC18 | [screenshot] | The spike's pill overlay over TextEdit with its caret in the document (`exhibits/spike-pill-light.png`), and the same pill after a drag, at its new place (`exhibits/spike-pill-dragged-light.png`). |
| AC19 | [reading] | [proof.md](proof.md) records 3 drags of the pill. Before, during and after each drag, the spike logs that it is not the active app and that TextEdit is the frontmost app, and the pill moved by the drag's distance (A1). A drag the spike could not make or log is `unproven`, not a pass. |
| AC20 | [screenshot] | The spike's tray icon in the menu bar with its menu open, and no spike icon in the Dock (`exhibits/spike-tray-menu-light.png`) (A3). |
| AC21 | [reading] | [proof.md](proof.md) records 3 picks of a tray menu item, each with the spike's log line for that item's action (A3). A pick the spike could not make or log is `unproven`, not a pass. |
| AC22 | [reading] | [proof.md](proof.md) records 3 holds of ⌥ alone through the event tap: each press shows the pill and each release hides it, through `AppHandle::update` called from the tap's thread, and the spike is never the active app (A6, A7). A hold the spike could not make or log is `unproven`, not a pass. |
| AC23 | [reading] | [proof.md](proof.md) records 3 holds of a key combination through rune's `global_shortcut_hold`, with whether each gave a press and a release (A2). With [Q14](questions.md) (a), a `wrong` result here alone does not stop the job while AC22 holds. |
| AC24 | [reading] | The spike lives only under `.scratch/probes/552/`, and the prover deletes it at the end of the proof. `git log --name-only main..HEAD` lists no spike file. The spike's source in [proof.md](proof.md) opens no path under `~/Library/Application Support/` and makes no Keychain call. `ps` after the proof shows no spike process. |

### What the merge changes

| AC | Check | Criterion |
|---|---|---|
| AC25 | [reading] | `git diff --name-only main...HEAD` lists only: `docs/adr/0007-rewrite-on-rust-and-rune.md`, files under `docs/factory/552-move-ui-to-rune/`, the new feature page and `README.md` under `docs/wiki/product/stories/`, `docs/wiki/README.md`, `CODE_STANDARDS.md`, `GLOSSARY.md` and `AGENTS.md`. Nothing under `src-tauri/`, `src/`, `tests/` or `scripts/`, no `Cargo.toml`, `Cargo.lock` or `rust-toolchain.toml` at the root, and no `crates/` or `app/` folder. |

### Wiki, glossary and AGENTS.md

| AC | Check | Criterion |
|---|---|---|
| AC26 | [reading] | `docs/wiki/product/stories/19-rewrite-on-rune.md` exists in the feature page format of `docs/wiki/README.md`: a lead that links the milestone and #553, `**Code:** none yet.`, *How it works today* with the slice 1 results (the ADR, the rules, the spike's results), and *Decisions* with Q4, Q7, Q9, Q11 and Q14, each with its why and why not. The stories `README.md` table has its row, and `docs/wiki/README.md` says the pages run 01 to 19. |
| AC27 | [reading] | `GLOSSARY.md` has a `## Rewrite` group with the terms Service, Service command, Service event, Rune pin, Rune app and Tauri app, each in the form of `.claude/skills/factory-domain/glossary.md`. Service event's entry keeps it apart from **Event** and **Add-on event**, and Service's entry apart from **Dictation session** and **Meeting session**. |
| AC28 | [reading] | `AGENTS.md` *Compatibility* has one more line: the rune app has its own bundle id, data folder and Keychain service and reads nothing of the Tauri app's; the rules hold for each app's own data; the link to ADR 0007. |

## Out of scope

- Any product code: the workspace, the crates and the app come in slice 2 (#554) and later. The empty, loading, error and first-run states, a crash partway, older data and a second run belong to those slices; the ADR's slice table names the owner of each (AC11).
- Moving installed users' data, and an update path from the Tauri app to the rune app ([Q2](questions.md), [Q4](questions.md)). Slice 9 (#561) owns signing, the feed and the app's name in `/Applications`.
- A draggable pill in the Tauri app. The spike drags a pill only to prove rune can.
- Tests: no criterion is `[test]`, because the job changes no code.
- `README.md` at the root: nothing a user sees changes.
- Retiring R1 to R4, R6, R9 and R12, which are about Tauri and Svelte: slice 10 (#562) does it with the code they cover.

## Risk

The merged diff is documents only, so the rows of `.claude/skills/factory-review/risk.md` give low: no row of *High* or *Medium* matches a changed line. The ADR decides what later slices do to rows in *High* (Stored data, Names a build looks up, Concurrency) and *Medium* (IPC, Shared frontend state), and the owner set slice 1 at medium ([Q3](questions.md)) with the PR waiting for `/factory approve` ([Q10](questions.md)). Tier: **medium**.

## Assumptions

- A1: Rune's `App::overlay` on macOS stays a non-activating panel while the user drags it: the spike never becomes the active app and the frontmost app keeps focus. probe needed: the spike shows an overlay with an `on_drag` handler that moves it, drags it 3 times over TextEdit (posted mouse events, or the owner's mouse), and logs `NSApplication.isActive` and `NSWorkspace.frontmostApplication` before, during and after each drag.
- A2: Rune's `global_shortcut_hold` gives a press and a release for a held key combination on macOS. probe needed: the spike registers ⌃⌥Space with `global_shortcut_hold`, holds it 3 times (posted key events, or the owner), and logs each press and release.
- A3: Rune's `App::tray` shows an icon and a menu while the app runs as an accessory app with no Dock icon, and a menu pick reaches the app. probe needed: the spike runs with `accessory: true` and a tray of two items, takes a screenshot with the menu open, checks the Dock, and logs 3 picks.
- A4: Rune builds on this Mac at one pinned `dev` commit with its `[patch.crates-io]` forks. probe needed: `cargo build` of the spike with rune at the commit `research/rune.md` read (`7248bfd`, written as its full hash) and the patch block of rune's README.
- A5: Rune can share one Cargo workspace with `transcribe-cpp` `=0.5.2` (`metal`), `parakeet-rs` `0.4.4` and `objc2` `0.6` with no version conflict, no `links` clash and no duplicate symbol at link, on one toolchain. probe needed: the same spike package uses all four and calls one function of each speech crate, then `cargo build` and `cargo tree -d`; when rune needs a toolchain other than 1.98.1, also `cargo check --manifest-path src-tauri/Cargo.toml` on it.
- A6: Today's event tap, a `CGEventTap` on its own run-loop thread as in `src-tauri/src/fnkey.rs`, runs beside rune's event loop and hears ⌥ held alone. probe needed: the spike starts a listen-only tap on its own thread, holds ⌥ 3 times, and logs each modifier change.
- A7: Rune's `AppHandle::update` can be called from a thread rune didn't start, and the view updates. probe needed: the tap thread of A6 calls `AppHandle::update` to show and hide the pill, and the spike logs each `view` call that follows.
- A8: A root `[workspace]` with `exclude = ["src-tauri"]` leaves `src-tauri/` building as its own package. probe needed: in `.scratch/probes/552/layout/`, a root workspace with one member under `crates/`, and under `src-tauri/` a package with its own `Cargo.toml` and a stub `src/lib.rs`; `cargo metadata` and `cargo check` run in both.
- A9: The Tauri app's bundle id is `com.dhruvsaxena.myna`. settled: `src-tauri/tauri.conf.json:5`
- A10: The Tauri app keeps its data in `Myna`, or `Myna Dev` for a dev build, which seeds itself from `Myna`, and its models in `Myna/models`, all under the user's Application Support folder. settled: `src-tauri/src/lib.rs:1709`, `src-tauri/src/lib.rs:1710`, `src-tauri/src/lib.rs:1713`
- A11: The Tauri app's Keychain service is `com.dhruvsaxena.myna.ai-provider`. settled: `src-tauri/src/ai.rs:36`
- A12: One `Arc<Mutex<Connection>>` is shared today by the Dictation session, the Meeting session, Follow-up, the add-on and the commands' `Data`. settled: `src-tauri/src/lib.rs:1722`, `src-tauri/src/lib.rs:1731`, `src-tauri/src/lib.rs:1748`
- A13: The spike pins rune at `7248bfd`, the `dev` commit `research/rune.md` read, so the research and the spike describe the same code. settled: `docs/factory/552-move-ui-to-rune/research/rune.md:3`
