# Design

Port the prototype; don't redesign it. The source is on the branch `prototype/pill-motion`: read it with `git show origin/prototype/pill-motion:src/routes/prototype-pill/+page.svelte` and `git show origin/prototype/pill-motion:src/routes/prototype-pill/Morph.svelte`. Take the markup of the row, the CSS and the spring code from there as they are, and wire them to the real events. Words are defined in [context.md](context.md#glossary).

Where the prototype and this file disagree on a size, a corner, a type size, a colour, an icon, a spring or a fade, the prototype is right ([Q3](questions.md)), except for the points under *Where the prototype is not the source*.

## Outputs

| File | What |
|---|---|
| `src/lib/pillState.ts` | New. The types `Style`, `Place`, `Look`, `Shown`; `STYLES`, `PLACES`, `WAVE`; `shown()`; `slots()`; `words()`. Erasable types only and no Svelte import, so Node runs it (A5). |
| `src/lib/PillSlot.svelte` | New. The port of `Morph.svelte`: one slot whose width follows its content on a spring and whose content cross-fades when its key changes. |
| `src/lib/Pill.svelte` | Rewritten. The shell and the row of five slots, in both styles, with the material. It draws only: the pill page and the Settings preview feed it. |
| `src/routes/pill/+page.svelte` | Rewritten around one pill: the events and timers of today, `shown()`, the status element, the place in the window, and `pill_frame`. |
| `src/lib/PillLook.svelte` | The two styles, and the preview as the same component with a still sample trace. |
| `src/routes/settings/+page.ts`, `src/routes/settings/+page.svelte` | Import the types from `pillState.ts`. |
| `src-tauri/src/pill.rs` | `STYLES` is `["capsule", "wave"]`. `pill_frame` replaces `pill_hit`. The poll's state and its pure functions. |
| `src-tauri/src/look.rs` | `glass` keeps the views that stay when the number of rects changes. |
| `src-tauri/src/lib.rs` | `pill_frame` in `generate_handler!` in place of `pill_hit`; the look in memory, filled in setup and refreshed by `look_set`. |
| `tests/tauri.ts` | The default answer for `pill_frame` in place of `pill_hit` (the commands check of `tests/commands.node-test.mjs` fails on a default answer that is not a command). |
| Docs | The wiki pages of `context.md`, `README.md` (the pill's styles), `DESIGN.md`'s *HUD pill* entry, and the ADR of `context.md` *New ADR* as `docs/adr/NNNN-<slug>.md`. |

`src/routes/prototype-pill/` is not added (AC60).

## Order of steps

1. Rust: `STYLES`, the style tests (AC1 to AC3). Done when: `cargo test pill::` passes those three.
2. `pillState.ts`: the types, `shown()`, `slots()`, `words()`. Done when: `pnpm test:unit` passes `tests/pill-state.node-test.mjs`.
3. `PillSlot.svelte` and `Pill.svelte`, ported from the prototype, drawn by the pill page for every row of the table. Done when: `tests/pill-states.spec.ts` passes the slot, size and motion criteria (AC7 to AC25, AC65, AC67 to AC69).
4. The pill page: the status element, the place in the window, the timers. Done when: AC26, AC47 to AC49, AC54 to AC58 and AC66 pass.
5. `pill_frame`: the page's report, then Rust's command, poll and glass. Done when: AC30 to AC44 and AC62 to AC64 pass.
6. `PillLook.svelte`: the preview. Done when: AC4, AC51 and AC52 pass.
7. Remove what is left of Orb, Card, `pill_hit`, the `.ask` segment and the page's `glass_set` call. Update the docs. Done when: AC6, AC38, AC44 and AC61 hold, and `pnpm check`, clippy and the Rust tests are clean.

## `pillState.ts`

- `Style` is `"capsule" | "wave"`. `STYLES` is `[["capsule", "Capsule"], ["wave", "Waveform"]]`. `PLACES` and `WAVE` (48) move here from `Pill.svelte` unchanged. 48 levels are more than the 142 points of the trace show; #579 raises it for the card.
- A function `style(value)` returns `"wave"` for `"wave"` and `"capsule"` for anything else. The pill page passes every look it receives through it (AC5).
- `Shown` is today's union from `Pill.svelte`, with these changes: a new `{ state: "ask"; rated: "up" | "down" | null }`, which also carries the fallback's reason when it follows Added without cleanup ([Q10](questions.md)); `recording` gets `muted?: boolean` and `stopAsk?: boolean`, which combine with `paused` and `mini` as today's flags do; `stt-ask` carries what the buttons need (`name`, `default`, `off`, `skip`) and `at` in place of `left`; `ending` carries `at` in place of `left`; `notes-failed` gets `pick?: boolean` for the unread pick.
- `shown(input)` takes one object with the fields the issue names: `dictation` (today's `pill` while `on`, else null), `ask`, `meeting` (`{ started, words, muted }` or null; `muted` is the `meeting` event's `mic === "muted"`), `call`, `choice`, `notes`, `showPill`, `mini`, `paused`, `stopAsk`. It returns a `Shown` or null, by the order of AC27, which is today's order in the page's `shown` and `meeting` values. It reads no clock: the page turns `at` into seconds.
- `slots(state, style)` returns the key of each slot, as the prototype's `kLead`, `kLabel`, `kSub`, `kTime` and `kActs` do, with the trace mode. Copy the prototype's table `T` and its `traceMode` and `quiet` rules. `T` is flat and has no row for the states that combine: add Paused with Stop? (Paused's row with the Stop? button), a muted recording with Stop? (it keeps "Muted", the grey badge and the flat trace), and the Ask after a fallback with its two rows after a thumbs press (the Ask's buttons on the row of Added without cleanup). Paused wins over muted: a recording with both set is Paused's row ([Q22](questions.md)). By the `quiet` rule, Waveform's Listening, Locked, Recording and Paused have no detail; a muted recording's is "Muted" (AC8).
- `words(state, key)` returns the status element's text by [Q9](questions.md)'s option (c). It takes no style, so the text is the same in both styles: the state table's label and detail joined by one space, also where Waveform draws neither, without "Adding in" and "Stopping in"; the label also for a state whose label is not drawn; "Recording" or "Recording paused" for the hidden pill; the shortcut by `spoken()` from `src/lib/shortcut.ts`. Empty for null.

## `PillSlot.svelte` and `Pill.svelte`

- `PillSlot.svelte` is `Morph.svelte` with its name changed. Keep its `Spring`, its `ResizeObserver` measure, its `items` list and its fade (opacity, 2 px blur, scale from 0.9) as they are.
- `Pill.svelte` takes: `style`, `state` (a `Shown`), `place`, `levels` (the last mic levels, oldest first), `secs`, `now`, `still` (the preview: no moving trace), and `onact(name)` for a button press. It renders the buttons itself, so the preview and the pill are the same markup. The page's `actions` snippet goes.
- Copy from the prototype: the shell, the row and its padding (`0 6px 0 12px`, Waveform `0 7px 0 14px`), the five `Morph` slots with their pads (8, 6, 8, 10), the flexible space with the trace, the end slot (6 points, Waveform 7), the indicator box, the badge and its marks, the icons, the buttons, the chip, the progress bar, and every CSS rule of those. One addition the prototype doesn't have: the shell is at most 480 points wide, and the detail is the only slot that shrinks when the row would pass it ([Q11](questions.md), AC67). Capsule's Listening detail has no 200-point maximum ([Q12](questions.md)). Leave out the card (`.card`, `.lines`, `lh`, `lw`), the drag (`pos`, `dock`, `lift`, `physics`) and the controls panel.
- Motion: stiffness 0.11, damping 0.86, cross-fade 170 ms. The springs `h`, `r` and `show` stay; `h` and `r` matter when the style changes.
- Reduce Motion: one `matchMedia('(prefers-reduced-motion: reduce)')` with a `change` listener sets `motion.instant`. When it is set: springs are set with `{ instant: true }`, fades have duration 0, the trace space's CSS transition is off, the pulse, the ring, the spinner and the dots have `animation: none`, and the Writing wave draws flat bars. The Listening and Recording trace still takes each new level.
- The shortcut in the Listening detail is `<Keys accel={key} named={false} />`, styled as the prototype's `kbd` (AC58).
- The material is in the component: `background: rgba(28,28,30, calc(.63 + var(--frost, .5) * .27))`, no `backdrop-filter`, no outer shadow, and the prototype's inner hairline. This is today's flat tint from the pill page, moved so that the preview has it too.
- The shell has no `role` and no `aria-live`. Each button keeps today's accessible name (AC49). On the Transcribe question, the default Local or provider button gets its ", default" from visually hidden text inside the button, right after its words and before the chip, not from an `aria-label` on it, so the chip's name inside the provider's button is still heard. Now has no chip and keeps `aria-label="Transcribe now, default"` ([Q24](questions.md)). A pressed thumbs button is `disabled`, as today (AC68). On the Transcribe question the default's button is drawn first and is the primary one ([Q14](questions.md)). The Off Mac chip has `role="img"` and `aria-label="Sends audio off this Mac"` ([Q8](questions.md), option (a)).

## The pill page

- One positioned element holds one `Pill`. Today's second spot for the meeting pill goes: `shown()` picks what to draw.
- While the pill goes, it keeps drawing the last state `shown()` returned, as today's page keeps `pill` for the fade: the slots don't empty and the width doesn't change until it is gone (AC66).
- Events, timers and button handlers stay as today (AC18, AC26): the `dictation`, `meeting`, `meeting-stt-ask`, `meeting-notes`, `call`, `dictation-ask`, `pill-hover`, `dictation-level`, `meeting-level`, `pill-look`, `meeting-show` and `look` listeners, 13 with the layout's. `dictation-lines` gets no listener (#579).
- The recording's trace in Waveform needs a history: keep the last `WAVE` values of `meeting-level`, as the page does for `dictation-level`.
- The place in the window is today's: 24 points from the bottom at the bottom Positions, 12 from the top at the top ones, 24 from the right at the right ones, centred at the others (AC54). At the right Positions the pill grows to the left.
- Show and hide use the prototype's `show` spring: opacity, an 8-point slide (up from below at the bottom, down from above at the top) and a scale from 0.94. With Liquid Glass on, keep today's rule: no slide and no scale, the pill fades in place, because the native glass can't follow them.
- The status element is `<span class="sr-only" role="status">{words(...)}</span>`, a sibling of the pill, with nothing else in it (AC47).
- The drag is today's code: `down`, `drag`, `up` and `getCurrentWindow().startDragging()` (AC55). A click with no drag on the hidden pill clears `mini` (AC17).

### `pill_frame`

The page sends `invoke("pill_frame", { hits, glass })`. `hits` is a list of `[x, y, w, h]`. `glass` is a list of today's glass rect: `{ x, y, w, h, radius, shown }`.

- Measure with offsets, never `getBoundingClientRect`: sum `offsetLeft` and `offsetTop` up the `offsetParent` chain, with `offsetWidth` and `offsetHeight`. A slide or a scale doesn't move these numbers (AC34).
- `hits`: for a meeting state, one rect, the shell. For the Ask rows, one rect, the buttons slot at its current width. For every other state, and when nothing shows, an empty list.
- `glass`: with Liquid Glass off (`glassOn` of `src/lib/look.ts`), an empty list. With it on, one rect: the shell's, `radius` 20 in Capsule and 14 in Waveform, `shown` false once the pill has gone. While a width spring runs towards a wider pill, the rect's width is the sum of the slots' targets (each `Spring`'s `target`, plus the row's padding and the trace's space, at most 480), anchored as the pill is: centred, or by its right edge at the right Positions. So the glass is already there when the pill arrives (AC37). While one runs towards a narrower pill, the rect is the shell's on each frame, so no bare glass stays past the pill's edge for the length of the spring ([Q13](questions.md), AC64). Once every spring has settled, it is the shell's rect (AC36).
- When to send: a `ResizeObserver` on the shell and on the buttons slot, a change of the shown state, of the style, the Position or the look, and the settle of the `show` spring each ask for a send. Sends are joined into one per `requestAnimationFrame` (AC35). Skip a send whose payload equals the last one sent, with one exception: a `look` event always sends, because the payload holds no tint and Rust applies the new one only on a call (AC63). A new Position moves the shell without resizing it, so no `ResizeObserver` fires: the send must come from the change itself (AC62).
- The page calls neither `pill_hit` nor `glass_set` (AC38).

## Rust

- `pill_frame(app, hits: Vec<[f64; 4]>, glass: Vec<look::Glass>)`:
  1. Store `hits`. Start the poll when the rule below says so.
  2. Take the look from memory. Call `look::glass(&app, "pill", glass, tint)`, with an empty list when `look::glass_on` is false.
- The look in memory is one `Mutex<Option<look::Look>>`, a static in `pill.rs` or Tauri managed state. Setup fills it from `look::get` where it reads the look today (`lib.rs`, near line 1768). `look_set` sets it after `look::set` succeeds and before it emits `look`. Never hold this lock and the database lock at the same time.
- The poll's state is one value under one `Mutex`: the rects and a flag, `polling`. Keep the decisions in pure functions so the tests need no window:
  - `set(rects) -> bool`: stores the rects; returns true, and sets `polling`, only when the rects are not empty and `polling` is false. The caller spawns the poll thread on true (AC41).
  - `pass() -> Option<Vec<[f64; 4]>>`: what the thread calls each 40 ms. With rects it returns them. With none it clears `polling` and returns `None`; the thread then makes the window ignore the mouse once more and ends (AC41, *Must never happen* 2).
  - `over(rects, pointer, frame) -> bool`: today's `inside`, true for any rect, false for none (AC39).
  - `hover(ignoring, over) -> Option<bool>`: `Some(over)` when the window must flip, else `None`. The thread sets `ignoresMouseEvents` and emits `pill-hover` only on `Some` (AC40).
- `look::glass`: when the number of views differs from the number of rects, keep the first views, remove only the extra ones from the end, and add only the missing ones (new ones start at alpha 0 and fade in, as today). A view that stays keeps its alpha (AC43).
- `glass_set` is unchanged (AC44).
- The Rust tests `look_defaults_to_capsule_at_the_bottom_and_saves_only_listed_choices` and `the_pointer_is_inside_only_over_the_buttons` use `card` and `inside`; they change with the code.

## Where the prototype and the issue differ

The prototype wins on each ([Q3](questions.md)).

| Point | The issue | The prototype, which is built |
|---|---|---|
| The buttons slot | A maximum of 200 points | No maximum. Transcribe with the provider first is about 310 points of buttons. The 110-point provider name keeps the pill under 480 (AC12). |
| The time slot | A maximum of 64 points | No maximum. Writing up notes has a 64-point bar, a gap and "100%". |
| The trace's space | Grows on the slots' spring | A CSS transition on `min-width` (0 to 142 points, 0.32 s, `cubic-bezier(.28,0,.22,1)`) and on opacity (0.2 s). |
| Text that ends the row | "A small end space" | An end slot of 6 points (Waveform 7) plus the row's padding: 12 points to the edge (Waveform 14). |
| The cross-fade | A fade | Opacity with a 2 px blur and a scale from 0.9. |
| The show | A slide | Opacity, an 8-point slide and a scale from 0.94, on the spring. |
| The primary button | Not said | Blue (`#0A84FF`) with light words, in place of today's white button. |
| The mic words in Waveform | "Muted" for a muted recording | The same, and no detail for a recording that is not muted. Capsule shows the mic words as they come. |
| Waveform's Listening and Locked | The hint, and "Adding in" before the seconds | No detail: Listening shows no hint, and Locked shows only "n s". Capsule shows both details. |

## Where the prototype is not the source

- **The fill.** The prototype's `rgba(28,28,30,.76)` is today's tint at the default Glass opacity. Build today's formula, so the opacity slider still works (#576, *Shared decisions*).
- **Colours that fail #506's contrast floors** ([Q7](questions.md), option (a)): use `--hud-2` for the detail and the time, and for the check and the chip's words the nearest colour that passes `tests/pill-glass-contrast.spec.ts`. Record each changed value in `build.md`.
- **The shortcut's keys** are the real ones, through `Keys.svelte`.
- **The Off Mac chip** shows whenever the Endpoint is off-device ([Q8](questions.md), option (a)).
- **The sample data** (the simulated level, the clock offset, the scenarios) is not built. The Settings preview uses `PillLook.svelte`'s still `wave` sample ([Q5](questions.md)).
- **Stop?** keeps the recording's mic words, and Transcribe now offers Skip when the question does (A7, A8).

## Selectors the tests use

- The positioned element keeps the classes `spot` and the Position, and `on` while the pill shows.
- The shell keeps the class `hud`, with the style as a second class (`capsule`, `wave`).
- Each slot has `data-slot`: `indicator`, `label`, `detail`, `time`, `buttons`. The indicator's content has `data-kind`: `bars`, `spin`, `check`, `warn`, `rec`, `still`, `live`, `glyph`, `glyph-still` or `trace`. The time's content has `data-kind`: `clock`, `left` or `pct`.
- The trace's bars are in an element with the class `trace`; the badge has the class `badge`.
- The status element is the page's only `[role="status"]`.

## Existing tests that change

The test writer changes these expectations with the new tests. Each is a consequence of a criterion, not a new decision.

- `tests/pill.spec.ts`: "Added where you were typing" becomes "Added"; the loops over four styles become two; `.hud.card` goes; `pill_hit` and `glass_set` become `pill_frame`; a locator that used `getByRole("status")` for the pill uses `.hud` or `.spot`, and one that read its text reads the status element.
- `tests/pill.spec.ts`, "Liquid Glass: a new tint re-dresses the glass, and turning it off takes the glass away": it stays, and expects one more `pill_frame` in place of one more `glass_set` (AC63).
- `tests/calls.spec.ts`: the names "Local, default", "<provider>, default" and "Transcribe now, default" stay (AC49). Its fixture's provider is off-device, so a locator with the exact name "Whisper" uses the name with the chip, "Whisper Sends audio off this Mac". A test that relied on Local always coming first follows the new order ([Q14](questions.md)).
- `tests/meeting.spec.ts`, `tests/calls.spec.ts`: "Writing up your notes…" becomes "Writing up notes", "Couldn’t write up your notes" becomes "Couldn’t write up notes", "Transcribe:" becomes "Transcribe"; the hidden pill is row-height; the "Stays on this Mac" badge on the pill goes and the off-device badge is the chip (Q8); `pill_hit` becomes `pill_frame`.
- `tests/pill-glass-contrast.spec.ts`: the `.ask` selector goes, both styles run, and the keys' letters are light with Liquid Glass on or off.
- `tests/pill-settings.spec.ts`: the Style options. Its fixtures that answer `pill_look_get` with `orb` and save `card` change to `capsule` and `wave`, with "Preview: Capsule pill" and "Preview: Waveform pill": Rust can't answer `orb` after AC1.
- `tests/select-menu.spec.ts`: the same change. It fakes `pill_look_get` as `orb`, expects the ticked option "Orb" and picks "Card"; it uses `capsule` and "Waveform" in their place.
- The polls that wait for 13 listeners stay at 13.
- A spec that tests a spring calls `emulateMedia({ reducedMotion: "no-preference" })` first (A6).

## Checks before the builder reports

- Rust tests with a time limit, `pnpm check`, clippy with no new warning, `pnpm test:unit`, and the Playwright specs named in `spec.md`.
- By eye in `pnpm tauri dev` with Liquid Glass on: no glass edge shows past the pill once it has settled or while it gets wider, and while it gets narrower no more than the sliver of one frame's lag. When more shows, stop and report it in `build.md`; don't pick another rule for the glass rect.
