# Context

## Decisions and ADRs

- [Q4](questions.md): the goal the owner confirmed for this slice, and what the later slices own.
- [Q3](questions.md): the design to build is the approved prototype, with line icons and no emoji. Where the prototype and the issue disagree, the prototype wins.
- [Q5](questions.md): the Settings preview shows a still sample trace.
- [Q6](questions.md): no partial-failure, crash or second-press state is new; a stored `orb` or `card` reads as `capsule`; no database change.
- [Q2](questions.md): the four slices. This job is slice 1.
- [Q7](questions.md), [Q8](questions.md), [Q9](questions.md): answered by the owner, each with the recommended option: #506's contrast floors stay, the Off Mac chip shows whenever the Endpoint is off-device, and the status element says the label and the detail.
- [Q10](questions.md) to [Q14](questions.md): answered by the owner, each with the recommended option: the Ask after a fallback keeps the warning and the reason, the detail gives way at 480 points, Capsule's Listening hint has no 200-point maximum, the glass follows a pill that gets narrower, and the default's button comes first on the Transcribe question.
- [Q15](questions.md) to [Q21](questions.md): what the spec review of cycle 1 fixed from the code and the recorded answers.
- [Q22](questions.md) to [Q24](questions.md): what cycle 2 fixed: a paused recording is not drawn as muted, the rows after a thumbs press that follows a fallback, and the name of the Transcribe question's default button.
- [Q25](questions.md): the owner kept every fix of Q15 to Q24. Where Q22 replaces part of Q15 and Q24 part of Q16, the later entry holds.
- [#517](https://github.com/dhruvsaxena1998/myna/issues/517): the full design of the rebuild, written before slicing. Its state table, slot rules, `pill_frame` rules and tests are this job's source where the prototype is silent.
- [#576](https://github.com/dhruvsaxena1998/myna/issues/576): the slices and the shared decisions: the prototype, the icons, today's material, the keys and values that stay.
- The prototype: `origin/prototype/pill-motion`, `src/routes/prototype-pill/+page.svelte` and `Morph.svelte`. The source of the look and the motion.
- [Job 506](../506-liquid-glass-pill-unreadable-over/spec.md): the pill's flat tint with a floor of 0.63, and the contrast floors over a white desktop that `tests/pill-glass-contrast.spec.ts` holds. Q7 is about these.
- [Job 478](../478-pick-local-or-cloud-transcription/spec.md): the Transcribe question, its default, Skip and the off-device badge. Q8 is about the badge.
- [Job 505](../505-modifier-only-shortcuts-for-voice/spec.md): a sided modifier shows its L or R on the pill's keycaps, through `Keys.svelte`.
- [Job 518](../518-transcribe-while-you-talk-cut/spec.md): the `dictation-lines` event and the id on `listening`. This job still doesn't draw them.
- [`AGENTS.md`](../../../AGENTS.md), *Compatibility*: settings keys keep their names and meanings, and an older build must keep working on data this build wrote.
- [`04-dictation.md`](../../wiki/product/stories/04-dictation.md), *Decisions*: the pill has no Done button and never takes focus. This job keeps the window's setup as it is.
- [`01-app-shell.md`](../../wiki/product/stories/01-app-shell.md): Liquid Glass behind the pill is a native `NSGlassEffectView` that Rust sizes from the page's rects.

## GLOSSARY.md terms

- [Endpoint](../../../GLOSSARY.md#ai): the provider on the Transcribe question's second button.
- [Off-device](../../../GLOSSARY.md#ai): when the provider's button carries the Off Mac chip.
- [Dictation session](../../../GLOSSARY.md#ai) and [Meeting session](../../../GLOSSARY.md#ai): they send the events the pill draws. This job doesn't change them.
- [Shortcut](../../../GLOSSARY.md#shortcuts): its keys show in the Listening detail.

## Code

- `src/routes/pill/+page.svelte`: the pill window's page. Its `shown` and `meeting` values (lines 41 to 51) become `shown()`; `hit` (line 115) and `syncGlass` (line 190) become the `pill_frame` report; the `.ask` segment (line 226) goes into the row.
- `src/lib/Pill.svelte`: the component with four styles, and the home of `Style`, `Shown`, `STYLES`, `PLACES` and `WAVE` today.
- `src/lib/PillLook.svelte`: Settings › Voice typing › Pill, with the preview and its still `wave` sample (line 10).
- `src/lib/Keys.svelte` and `src/lib/shortcut.ts`: the keycaps and `spoken()`, the keys' names for the status element.
- `src/lib/HostPill.svelte`: today's off-device icon on the Transcribe question, which the chip replaces on the pill. Settings still uses it.
- `src/lib/look.ts`: `glassOn`, which decides whether the page sends a glass rect. `syncGlass` there is Settings' and stays.
- `src/lib/meetings.ts`: `SttAsk`, the Transcribe question's payload, and `left`, the seconds to a time.
- `src-tauri/src/pill.rs`: `STYLES` (line 15), `look` and `set_look` (lines 26 to 39), `pill_hit` and its poll (lines 118 to 141), `inside` (line 144), and the tests at the end.
- `src-tauri/src/meeting_session.rs`, `mic_word` (line 451): the `meeting` event's `mic` is `paused` while the recording is paused, else `live` or `muted` while the add-on mirrors the mute button, else null.
- `src-tauri/src/storage.rs`, `read_choice` (line 141): a stored value that is not a listed choice reads as the default. This is why `orb` and `card` read as `capsule` once they leave `STYLES`.
- `src-tauri/src/look.rs`: `Glass` (line 120), `glass_on` (line 47), `tint`, and `glass` (line 137), which removes every view when the count changes (line 147).
- `src-tauri/src/lib.rs`: `pill_look_get` and `pill_look_set` (lines 517 to 526), `look_set` (line 535), `glass_set` (line 545), `generate_handler!` (line 1699), and the setup that reads the look (line 1768).
- `src-tauri/tauri.conf.json` (line 114): the pill window, 720 × 100. Unchanged.
- `src/routes/onboarding/+page.svelte` (line 47): the key test listens for `dictation` with `state: "listening"`.
- `tests/tauri.ts`: the faked backend, its `__emit` and `__calls`, and its default answers by command name.
- `tests/pill.spec.ts`, `tests/pill-settings.spec.ts`, `tests/pill-glass-contrast.spec.ts`, `tests/meeting.spec.ts`, `tests/calls.spec.ts`: today's pill tests, the prior art for the new ones.
- `tests/meetings.node-test.mjs`: how a Node test imports a `.ts` file from `src/lib/`.
- `tests/commands.node-test.mjs`: fails when the page calls a command that is not registered, or `tests/tauri.ts` answers one that doesn't exist.
- `playwright.config.ts` (line 6): WebKit, with Reduce Motion on by default.

## New ADR

- The pill page reports its rects in one message per frame: `pill_frame` carries the click rects and the glass rect together, measured in layout coordinates, and Rust takes the look from memory, not the database. It replaces `pill_hit` and the page's `glass_set`, because two messages measured at different times, and only when a hand-kept list changed, left buttons that took no click (Q21).

The two styles and the prototype's look are cheap to change, so they get no ADR. The fixed window and the drag belong to #577 and #578.

## Wiki pages

- `docs/wiki/product/stories/04-dictation.md`: the **Code:** line gets `src/lib/pillState.ts`, `src/lib/PillSlot.svelte`, `tests/pill-states.spec.ts` and `tests/pill-state.node-test.mjs`; *How it works today* says two styles, the row of slots, text that ends in "…", the 480-point limit, the thumbs buttons in the row as icons, the status element and Reduce Motion; *Decisions* gets "two styles, built from one row of slots" and "the page reports its click and glass rects each frame".
- `docs/wiki/product/stories/05-meeting-capture.md`: the pill's wording for the Transcribe question, the notes states and the hidden pill, and that both styles draw every meeting state.
- `docs/wiki/testing/coverage.md`: the `pill.rs` row names `pill_frame` in place of `pill_hit`.

## Glossary

| Word | Meaning |
|---|---|
| Pill | The small floating panel that shows what Myna does during a dictation or a meeting. It lives in its own window, which never takes focus and lets clicks through outside its buttons. |
| Style | Here, the pill's look: Capsule or Waveform, stored under `pill_style` as `capsule` or `wave`. Not `GLOSSARY.md`'s Style, which is a dictation cleanup prompt. |
| Capsule | The style with fully round ends, 40 points high. |
| Waveform | The style with 14-point corners, 44 points high, whose indicator in the states about the voice is a badge and a trace. |
| Position | Where the pill sits on the screen: `bottom`, `top`, `bottom-right` or `top-right`, stored under `pill_place`. |
| Row | The one line every state is drawn on. |
| Slot | One of the row's five places, in this order: indicator, label, detail, time, buttons. |
| Indicator | The first slot: level bars, a spinner, a check, a warning, a dot or the glyph; in Waveform's states about the voice, the badge. |
| Badge | Waveform's round 24-point mark: red with a mic while dictating, red with a dot while recording, grey when paused, muted or writing. |
| Trace | Here, Waveform's bars of the last mic levels, newest on the right, between the detail and the time. Not `GLOSSARY.md`'s Trace, the record of one dictation, which `feedback_set` and the Ask's `trace` id name. |
| Locked | The row "Locked, last 30 s": a tap-mode dictation in its last 30 seconds, with the countdown. Not the whole of tap mode, which is the row "Listening, tap". |
| Hidden | The recording pill after its hide button: the rows Hidden and Hidden, paused, drawn as the glyph. It still shows and takes clicks. |
| Gone | No pill shows: `shown()` returns nothing and the fade has ended. The opposite of Hidden for the click rects: a pill that has gone has none. |
| Glyph | The Myna mark, the only content of the two Hidden rows. |
| Off Mac chip | The text chip "Off Mac" inside the provider's button on the Transcribe question, named "Sends audio off this Mac" for screen readers. |
| Shell | The pill's outer element: its fill, corners and size. |
| Prototype | The approved design on the branch `prototype/pill-motion`, route `/prototype-pill`. |
| `shown()` | The pure function in `src/lib/pillState.ts` that picks which state the pill draws. |
| `pill_frame` | The message from the pill page to Rust with `hits`, the rects that take clicks, and `glass`, the rect the native glass goes behind. |
| Click rect | A rect of `hits`: the window takes the mouse only while the pointer is over one. |
| Poll | The Rust thread that checks every 40 ms whether the pointer is over a click rect, and tells the page with `pill-hover` when that changes. |
| Layout coordinates | An element's place from its offsets summed up to the window, in CSS pixels, which a slide or a scale doesn't change. |
| Status element | The visually hidden `role="status"` element that holds the shown state's words for VoiceOver. |
| Liquid Glass | macOS 26's native glass, an Experimental switch. With it on, Rust puts a glass view behind the pill. |
| Glass opacity | The slider that sets how dark the pill's flat tint is, from 0.63 to 0.9. |
| Ask | The state after a dictation with Rating prompt on: Added, or Added without cleanup with its reason, with the thumbs up and thumbs down buttons. |
| Mic words | How a meeting's mic is, in words from the backend, such as "Mic live" or "Muted · mirrored from Google Meet". |
| Fixture | The state table of `spec.md`, each row in each style, as the Playwright specs play it. |
| Worst-case fixture | The fixture's rows with the longest payloads: mic words of 60 characters, a provider name of 40 characters with Skip and the Off Mac chip, a clock past 60:00, a title, hint and reason of 80 characters each, and the Shortcut `Control+Alt+Shift+Space` with a right-side Alt. |
