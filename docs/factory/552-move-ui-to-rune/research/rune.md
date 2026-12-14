# Research: can rune replace Tauri 2 and Svelte as Myna's UI

Source: a shallow clone of https://github.com/anomalyco/rune at `dev` rev `7248bfd` (2026-12-14), plus `gh api` for the repo counts. Paths below are in that clone. Nothing was built or run: every row is read from source, docs and issues, not from a test run. Where a row is an inference, it says so.

## Verdict

Partial. Rune can cover every shell feature Myna uses, and it has a purpose-built answer for the pill. It is not a safe base to move to today, because it is pre-release with no API promise.

- Rune is a single-process native Rust UI. A `view(&State) -> El` function builds the tree, and handlers mutate `&mut State`. There is no webview, no IPC and no JavaScript.
- It is not a drop-in for Tauri plus Svelte. Moving means rewriting all five windows as Rust view functions and rewriting the Tauri wiring in `lib.rs` (commands, events, plugins). The 33k-line backend logic (session, meeting, ai, models) can stay as Rust, called through `AppHandle::update`.
- The shell items map one to one: tray (`App::tray`), global shortcuts including hold-to-talk (`global_shortcut_hold`), accessory (no Dock) mode, signed updater (`rune-update`), signed and notarized bundling (`rune bundle`).
- The pill maps to `App::overlay`: a non-activating `NSPanel` at status level on every Space, transparent, with a key policy that never takes focus (`crates/rune/src/overlay.rs`, lines 1 to 25). The module doc names "a recording HUD, meeting capsules" as its use case.

### Top risks

1. **No stability promise.** `CHANGELOG.md` line 3: "Rune has no releases yet; consumers pin `dev` revs." There is no version, no tag and no semver policy. The README says "Rune is pre-release". Issue #4056 (semver checks in CI) is open.
2. **Rate of change and test health.** The repo was created 2026-10-22. It has more than 7000 issues and PRs in 7 weeks. Issue #6275 (2026-12-11) reports "194 rune lib tests fail on dev 720a619c8". Recent commits are named "Wave 6A/6D/6E macOS ... regressions" (#7084, #7080, #7070). Every bump of the pinned rev is a risk for a macOS-only app that depends on exact pixel and focus behaviour.
3. **One maintainer, no outside contributions.** All 50 commits in the cloned history are by Luke Parker. The README says "We don't take pull requests." A bug Myna hits is fixed by filing an issue.
4. **Fork burden.** Myna must carry a `[patch.crates-io]` block for forks of winit, wgpu-hal, naga, parley_engine and sctk-adwaita, pinned to the same rev (README, *Add it*). The repo is about 2.9 million lines of Rust.
5. **Migration of installed users.** `rune-update` signs with Ed25519 and uses its own manifest. Tauri's updater expects minisign signatures and its own JSON. The last Tauri build would have to fetch a Rune build in a format Tauri accepts. This is my inference from the two formats, not tested, and it matters less while Myna has two beta testers.
6. **The pill's drag and real-world behaviour on macOS is unproven.** The overlay example README says "Windowed paths are compile-checked, not exercised on a desktop." This covers that example, not every path, but nothing in the repo proves a draggable pill that stays unfocused.

## Evidence table

yes means Rune has it and the source shows it. partial means it exists with a stated limit or a gap Myna must fill. no means Rune does not have it.

| # | Item | Result | Evidence |
|---|------|--------|----------|
| 1.1 | A released version | no | `CHANGELOG.md` line 3: no releases. `gh release list` returns nothing. `git tag` is empty. |
| 1.2 | Release cadence | partial | No releases. The `dev` branch gets many commits a day (top 15 commits all dated 2026-12-14). Crates.io has maintainer-staged `0.0.0-dev.N` snapshots under `rune-ui` (README, *Development builds on crates.io*). |
| 1.3 | API stability promise | no | README: "Rune is pre-release. Pin a rev of `dev`; `dev` is never rewritten." `dev` is not rewritten, but nothing stops API changes. |
| 1.4 | Contributors | no | 15 contributors by `gh api`; 50 of 50 sampled commits by one author. README: "We don't take pull requests." |
| 1.5 | Open bugs | partial | 62 open issues (`gh api repos/anomalyco/rune`). Open items include #6275 (194 failing lib tests), #6858 (`positioned_text` glyphs paint over later overlay UI), #7035, #7055. |
| 1.6 | Who uses it | partial | 10584 stars, 504 forks. The README shows "A coding agent app built with Rune" (`demo/opencode`) and `themes/opencode`. No third-party production app is named in the repo. |
| 2.1 | macOS support | yes | Built and tuned for macOS first: `scripts/mac-app`, `rune-mac`, `MTLBinaryArchive` cache (commit df725c3), `rune bundle` for macOS. `ARCHITECTURE.md` line 140. |
| 2.2 | Rendering backend | yes | wgpu with a native `objc2-metal` backend plugged into wgpu's `custom` backend, on by default on macOS (`ARCHITECTURE.md` lines 140 and 141). Rune patches `wgpu-hal` and `naga`. |
| 2.3 | Text shaping | yes | Parley shapes and wraps. Rune ports the CoreGraphics font-smoothing pipeline on macOS (`crates/rune/README.md`, *Text, editing, and key routing*). |
| 2.4 | IME | partial | Native `NSTextInputClient` bridge on macOS (same section). A fix for `Tx::live_only` in `App::on_ime` landed today (0e988b0), so the area is still moving. |
| 2.5 | Accessibility, VoiceOver | yes | AccessKit adapters map to `NSAccessibility`; every window and overlay exposes a tree (`crates/rune/README.md`, *Accessibility*; `crates/rune/src/a11y/`). Issue #6839 asks for tree-generation speedups. |
| 2.6 | HiDPI | yes | Headless tools take `--scale`; layout is in logical points and positions in physical pixels (`examples/overlay/README.md`). I read no macOS Retina bug in the issue list. |
| 3.1 | Multiple windows | yes | `App::window`, `run_windows`, `shared_window` (shared state) in `ELECTRON.md`, first row of the feature map. |
| 3.2 | Transparent, borderless window | yes | `WindowOptions::borderless`, `WindowOptions::overlay`; transparent overlays (`examples/overlay/README.md`). |
| 3.3 | Floating panel that does not steal focus (pill) | yes | `App::overlay`: macOS non-activating `NSPanel` at status level on every Space, ordered front without key focus unless asked (`crates/rune/src/overlay.rs`, macOS bullet). `KeyPolicy` and `OverlayInput` in `crates/rune/src/overlay/options.rs`. |
| 3.4 | Window levels | yes | `OverlayOptions::level`, `OverlaySpec::macos_level`, `set_macos_level` (`options.rs`, `overlay.rs`). Plain windows are winit windows, not panels (`examples/overlay/README.md`). |
| 3.5 | Show and hide without activating the app | yes | `AppHandle::show` shows without requesting focus; `open` activates (`crates/rune/src/app/handle.rs`). Overlays have `prewarm` so the first show is instant (`options.rs`). |
| 3.6 | Private macOS API needs (Tauri's `macos-private-api`) | yes | Rune does the transparency and panel work itself through `objc2`. Myna would not need Tauri's private-api flag. |
| 3.7 | Pill drag | partial | `OverlayInput` sets regional input, and `on_drag` handlers exist on `El` (`crates/rune/README.md`, *Views, state*). `El::window_drag` moves a normal window (`ELECTRON.md`). I found no example that drags a non-activating overlay, so it is unproven. |
| 4.1 | Tray icon and menu | yes | `Tray::new`, `TraySpec`, `TrayItem::action/check/submenu`; macOS `NSStatusItem` (`ELECTRON.md`, `Tray` row). The overlay README is out of date on this: it says status items are not implemented. |
| 4.2 | App menu | yes | `App::menu`, `MenuItem`, `AppHandle::set_menu`; native menus on macOS (`ELECTRON.md`, `Menu.setApplicationMenu` row). |
| 4.3 | Global shortcuts | yes | `App::global_shortcut` and `global_shortcut_hold` (press and release, "for hold-to-talk") in `crates/rune/src/shortcuts/mod.rs` lines 366 to 375. Myna's `hotkey.rs` may still need its own event tap for keys a Carbon-style shortcut can't catch; not checked. |
| 4.4 | Dock hiding | yes | `App::accessory`; `run_windows_with_args(RunOptions { accessory: true }, ...)` for menu-bar apps (`examples/overlay/README.md`). |
| 4.5 | Auto-update | partial | `rune-update`: macOS `.app` atomic swap, Ed25519-signed manifests, deltas, `StaticJsonFeed` and `GitHubReleasesFeed` (`crates/rune-update/src/lib.rs`, `trust.rs`). The Tauri flat JSON is read only in tests (`feed_crypto_torture.rs` line 684). `ELECTRON.md` says downstream rollout validation is still open (#6142). Myna's `beta.json` and minisign keys would change. |
| 4.6 | Code signing and bundling | yes | `rune bundle` makes `.app`, `.dmg`, hardened-runtime `codesign`, `notarytool` and `stapler` (`ELECTRON.md`, last table row; `crates/rune-cli/README.md`). |
| 4.7 | Notifications, login item, Keychain | yes | `rune-notify`, `rune::login_item` (`SMAppService`), `rune::credentials` (Keychain). Bundled `.app` required for some (`ELECTRON.md`). |
| 5.1 | Multi-line text input, selection, copy and paste | yes | `text_input` is multi-line; `TextEdit` has selection, undo, rich marks, HTML clipboard (`crates/rune-edit`; `crates/rune/README.md`). Return does not insert a newline unless `.return_inserts_newline(true)`. |
| 5.2 | Scroll lists of thousands of rows | yes | `El::virtual_rows` mounts visible rows plus overscan (`crates/rune/README.md`, *Views, state*). Perf commits on virtual rows landed today (30008eb). Open issue #7055 covers nested sheet scrolling cost. |
| 5.3 | Rich text and markdown | partial | `rune-headless` has a markdown rendering contract that takes a parsed `MarkdownDocument` and slot closures; it has no parser (`crates/rune-headless/src/markdown/mod.rs`). `rune-kit-core` has `markdown/` and `syntax/` (80 languages in `rune-highlights`). Myna must feed it a parser such as `pulldown-cmark`, the module doc says. |
| 5.4 | Menus and dropdowns | yes | `rune-kit-core/src/overlays`: `combobox`, `menu`, `popover`, `dialog`; native `popup_menu` on macOS (`ELECTRON.md`). |
| 5.5 | Forms and settings controls | yes | `rune-kit-core/src/controls`: switch, slider, checkbox, radio, segmented, field, number_field, shortcut_recorder. `examples/settings`. |
| 5.6 | Animation | yes | Analytic springs and tweens in `rune-motion`; `El::motion`; `Live<T>` for 120 Hz values (`ARCHITECTURE.md`; `crates/rune/README.md`). |
| 5.7 | Theming and dark mode | yes | `ColorScheme`, `Cx::system_dark`, `themes/` (`ELECTRON.md`, `nativeTheme` row). |
| 5.8 | Drag interactions | yes | `El::on_drag` with `Drag::cancelled/escaped`; file drag in and out (`examples/drag-out`, `examples/drop-files`). |
| 6.1 | State model | yes | Retained element tree rebuilt from `view(&S, &mut Cx<S>) -> El`; handlers run with `&mut S`, no signals or messages. Hover and press retarget without calling `view` (`crates/rune/README.md`, *Views, state*). |
| 6.2 | Async integration | partial | One UI thread. `rune::task::spawn`, `rune::task::serve` and `rune::Latest` run work on Rune's own thread pool. `rune` has no tokio dependency (grep of the three Cargo.toml files). Myna's tokio code runs beside it and calls `AppHandle::update` (a thread-safe `Clone` handle, `app/handle.rs`). |
| 6.3 | Backend events to the UI | yes | `AppHandle::update` / `update_if` / `wake`; `Live<T>` and `LiveText` for streams that should not rebuild `view` (`ELECTRON.md`, *Electron IPC vs. Rune background task*). Replaces Tauri `emit` and `listen`. |
| 7.1 | Headless tests | yes | `App::headless_runtime` drives clicks, keys, text input, timers and a11y assertions in `cargo test` with no window (`crates/rune/README.md`, *Agent tooling*). |
| 7.2 | Snapshot tests | yes | `--snap out.png`, `--tree tree.json`, `--script`, `--scene`, on a virtual clock with the real renderer (same section). Replaces Playwright. |
| 7.3 | Driving a real window from tests | partial | Headless runs create no native windows (`examples/overlay/README.md`). Real-window behaviour (focus, Spaces, panel level) has no scripted check. |
| 8.1 | Objective-C and Swift interop | yes | `objc2` is used throughout (`crates/rune-mac`); `El::native_view` hosts an app-owned `NSView` such as `WKWebView`; windows give `raw-window-handle` (`crates/rune/src/native_view/mod.rs`). Myna's `swift-rs` code can stay as it is, since it links from Rust (inference). |
| 8.2 | Capture exclusion, window number | yes | `OverlayOptions::exclude_from_capture`; `window_number()` for `SCContentFilter` (`options.rs`; `examples/overlay/README.md`). |
| 8.3 | Embedding a web view | partial | `native_view` is only a host; Rune ships no webview. A WKWebView example is not in the repo, and Linux has no backend (#412). |
| 8.4 | Crash capture | partial | Panic recovery only; native crash dumps are not built in (`ELECTRON.md`, `crashReporter` row, #5273). |

Counts: 30 yes, 11 partial, 3 no (items 1.1, 1.3 and 1.4), 44 rows.

## Architecture Rune pushes Myna toward

- **One process, one language.** The UI is Rust. Backend modules become plain Rust modules that the UI state owns or reaches through an `AppHandle<State>`. Tauri commands and events go away.
- **One state type per window, or one shared state.** Myna's main, settings, update and onboarding windows can share one `State` through `shared_window`. The pill is a separate overlay with its own small state, fed from the dictation thread through an `OverlayHandle` (`overlay.rs`, line 2).
- **Views are functions, not components with stores.** Svelte stores become fields on `State`. High-rate data (audio level, live transcript) goes in `Live<T>` so it does not rebuild the view.
- **Tests move into `cargo test`.** Playwright in `tests/` is replaced by `headless_runtime` plus PNG and tree snapshots. Tests for focus and window level stay manual.
- **Toolchain.** Rune pins Rust 1.99.1 and edition 2024 (`rust-toolchain.toml`, workspace `Cargo.toml`), and its patched forks must be in Myna's workspace root.

## Gaps Myna would build, largest first

1. **All UI, rewritten.** Five windows, chat panel, settings forms and meeting notes move from Svelte to Rust views. Rune's kit covers the controls, so this is work, not research. It is the biggest item by far.
2. **The Tauri seam in `lib.rs`.** Commands, events, window creation and plugin setup become Rune `App` setup and `AppHandle` calls. Every backend call that the UI made over `invoke` becomes a direct call or a `task::spawn`.
3. **Updater migration.** A Rune-signed feed and key, a new `beta.json` shape (additive fields only, by `AGENTS.md`), and a bridge release for builds that still run the Tauri updater.
4. **Markdown and chat rendering.** Add a parser, wire slots for code, tables and links, and check streaming chat text against `virtual_rows` and `selectable` text.
5. **The pill's drag and hold behaviour.** Prove a draggable, non-activating overlay on a real Mac, with `global_shortcut_hold` or the existing `hotkey.rs` driving it.
6. **Rev pinning discipline.** A bump policy for a `dev` rev, since there is no release to follow.
7. **Playwright test replacement.** Port the existing UI tests to `headless_runtime`. Small once the UI exists.
8. **A web view, only if needed.** Not needed unless Myna renders HTML it cannot express as Rune elements.
