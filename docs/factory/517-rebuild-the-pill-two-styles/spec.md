---
id: 517
title: "Rebuild the pill: two styles, smooth states, a window that fits"
issue: https://github.com/dhruvsaxena1998/myna/issues/517
created: 2026-12-14
---

## Summary

Slice 1 of #576. The [pill](context.md#glossary) is rebuilt as one component in two [styles](context.md#glossary), Capsule and Waveform, with the look and motion of the approved [prototype](context.md#glossary): five [slots](context.md#glossary) on springs, text that ends in "…", no pill wider than 480 points, line icons and no emoji. The page reports its click and glass rects in one message, [`pill_frame`](context.md#glossary), so every button takes clicks.
Out of scope: the 480 × 170 window and placement (#577), the drag and its lift (#578), the live card and its lines (#579).
Risk tier: high. 61 criteria: 47 by test, 8 by reading, 3 by screenshot, 3 after apply.

## Problem

The pill is the small panel that shows what Myna does while someone dictates or records a meeting. Today it breaks in ways its user can see ([#517](https://github.com/dhruvsaxena1998/myna/issues/517), [Q4](questions.md)):

- Long text is cut off: a long error, fallback reason or failed write-up runs past the pill's window.
- The thumbs buttons sit beside the pill, not in it, and can fall outside the window, where no click reaches them.
- After the meeting clock goes from 9:59 to 10:00 the Stop button can stop taking clicks. The page measures the click area only when a hand-kept list of values changes (`src/routes/pill/+page.svelte`, `hit`), and the clock is not in the list.
- With Liquid Glass on, the glass fades out and in when the thumbs buttons or a meeting pill appear, because Rust removes and recreates every glass view when their number changes (`src-tauri/src/look.rs`, `glass`).
- With the Card style a meeting pill shows a warning icon and no words. Meeting states are drawn as Capsule whatever style is picked.
- The Settings preview doesn't look like the real pill: the pill's material is set on the pill page, not in the component.
- A state change swaps the whole pill at once. The size jumps, and text, icons and buttons change size and weight between states.

## What changes

How: [design.md](design.md). The look and motion are the prototype's ([Q3](questions.md)); `design.md` lists each point where the prototype and the issue differ.

- **Two styles.** Settings › Voice typing › Pill offers Capsule and Waveform. Orb and Card are gone. A stored `orb` or `card` shows as Capsule. Saving any choice in Settings then stores `capsule`. The keys `pill_style` and `pill_place` and the values `capsule` and `wave` stay as they are.
- **One row of five slots.** Every state is the same row: indicator, label, detail, time, buttons, in that order. A state change moves only the slots that change. Each slot's width follows its content on a spring, and new content cross-fades in over 170 ms, so the pill glides between sizes.
- **One size per style.** The row is 40 points high in Capsule and 44 in Waveform, in every state. Text is 13 px. Buttons are 28 points high in Capsule and 30 in Waveform. A button that ends the row sits 6 points from the pill's edge in Capsule and 7 in Waveform.
- **A pill is never wider than 480 points.** A label longer than 160 points, a detail longer than 200 points and a provider name longer than 110 points end in "…".
- **Every button is in the row,** the thumbs buttons included, so it is inside the pill and inside the window.
- **Icons, not emoji.** Every button without words and every status mark is one of the prototype's line icons: thumbs up, thumbs down, hide, pause, play, stop, close, check, warning.
- **Waveform.** In the states about the voice (Listening, Locked, Recording, Paused, Writing, Cleaning up) the indicator is a round badge, and a [trace](context.md#glossary) of the last mic levels fills the space up to the time. Listening, Locked, Recording and Paused have no label. Writing and Cleaning up keep theirs. A muted recording shows "Muted" as its detail, a grey badge with a slashed mic and a flat trace. Every other state is drawn as in Capsule, at Waveform's sizes.
- **Both styles draw every meeting state.** The hidden recording pill is a row-height pill with the Myna glyph, in place of today's upright bubble.
- **Every button takes clicks, at every width.** The click area follows the pill on every frame its size changes. With Liquid Glass on, the glass stays behind the pill and doesn't fade when buttons appear.
- **VoiceOver** hears a state's words once, from a hidden status element, and never the clock, a countdown or the trace ([Q9](questions.md)).
- **Reduce Motion** turns off the springs, the cross-fade, the show slide, the pulses, the spinner's turn and the Writing wave. It is followed while the pill shows. The live trace still follows the voice.
- **The Settings preview** is the same component as the pill, with the same material, in both styles. It shows Listening with a still sample trace ([Q5](questions.md)).
- **What stays:** the window (720 × 100 points), the pill's place in it at each [Position](context.md#glossary), the events that show and hide each state and their times, what each button does, and the drag of a meeting pill.

The states, slot by slot. "—" is an empty slot. This table is the contract, and the Playwright fixture is this table.

| State | Indicator | Label | Detail | Time | Buttons |
|---|---|---|---|---|---|
| Listening, hold | level bars | Listening | Release ⌥Space to paste | clock | — |
| Listening, tap | level bars | Listening | Press ⌥Space again to paste | clock | — |
| Locked, last 30 s | level bars | Listening | Adding in | n s | — |
| Writing | spinner | Writing… | — | — | — |
| Cleaning up | spinner | Cleaning up… | — | — | — |
| Added | check | Added | — | — | — |
| Added without cleanup | warning | Added without cleanup | the reason, such as Timed out | — | — |
| Error, and meeting warnings | warning | the title | the hint | — | — |
| Ask | check | Added | — | — | thumbs up, thumbs down |
| After thumbs up | check | Added | — | — | thumbs up, pressed |
| After thumbs down | check | Added | — | — | thumbs down, pressed; Fix it |
| Call detected | live dot | Meeting detected or Huddle detected | what it is, such as Chrome | — | Start notes, close |
| Recording | record dot | Recording | the mic words when there are any | clock | hide, pause, stop |
| Stop? | record dot | Recording | the mic words when there are any | clock | hide, pause, Stop? |
| Paused | grey dot | Paused | — | clock | hide, resume, stop |
| Hidden | glyph | — | — | — | — |
| Hidden, paused | grey glyph | — | — | — | — |
| Call ended | record dot | Call ended | Stopping in | n s | Keep recording, Stop now |
| Transcribe, Local first | live dot | Transcribe | — | n s | Local, the provider, Skip if offered |
| Transcribe, provider first | live dot | Transcribe | — | n s | the provider, Local, Skip if offered |
| Transcribe now (no saved [Endpoint](../../../GLOSSARY.md#ai)) | live dot | Transcribe | — | n s | Now, Skip if offered |
| Writing up notes | spinner | Writing up notes | — | progress bar and n % | — |
| Notes saved | check | Notes saved | — | — | Open, close |
| Notes failed | warning | Couldn’t write up notes | the reason | — | Try again, close |
| Notes failed, unread pick | warning | Couldn’t write up notes | the reason | — | Open, close |

The provider's button carries the Off Mac chip when the Endpoint is [off-device](../../../GLOSSARY.md#ai), in either order ([Q8](questions.md)).

## Must never happen

None of these is of class security or data loss: the pill draws state and stores nothing but the two look keys ([Q6](questions.md)). So no item needs a fault matrix.

1. **A button that shows on the pill doesn't take a click** ([Q4](questions.md), [#517](https://github.com/dhruvsaxena1998/myna/issues/517)). Failure states:
   - the clock gets a new digit, 9:59 to 10:00: [AC32](#the-click-area-and-the-glass)
   - the thumbs buttons appear, or Fix it appears after thumbs down: [AC30](#the-click-area-and-the-glass)
   - a meeting pill changes width (Stop?, Call ended, Transcribe): [AC31](#the-click-area-and-the-glass)
   - a width spring is running: [AC35](#the-click-area-and-the-glass)
   - the pill is sliding in when it is measured: [AC34](#the-click-area-and-the-glass)
   - the pointer moves from one click rect to another: [AC39](#the-click-area-and-the-glass), [AC40](#the-click-area-and-the-glass)
   - rects are cleared and set again before the poll has seen the clear: [AC41](#the-click-area-and-the-glass)
2. **The pill's window blocks a click on the app underneath, where no button and no meeting pill is drawn** ([#517](https://github.com/dhruvsaxena1998/myna/issues/517)). Failure states:
   - the pill hides: [AC33](#the-click-area-and-the-glass)
   - a dictation state with no buttons shows: [AC33](#the-click-area-and-the-glass)
   - no rect is set while the poll's last pass runs: [AC39](#the-click-area-and-the-glass), [AC41](#the-click-area-and-the-glass)
3. **A stored pill style breaks the pill, in this build or an older one** ([Q6](questions.md); `AGENTS.md`, *Compatibility*). Failure states:
   - `orb` or `card` is stored, from an older build: [AC1](#the-two-styles), [AC5](#the-two-styles)
   - an unknown value is stored: [AC1](#the-two-styles)
   - a caller saves `orb` or `card`: [AC2](#the-two-styles)
   - the user had Orb or Card and changes only the Position: [AC3](#the-two-styles)
   - an older build opens the data this build wrote: [AC2](#the-two-styles), [AC59](#what-stays-as-it-is)
4. **Text or a button is drawn past the pill's edge, or the pill is wider than 480 points** ([Q4](questions.md)). Failure states:
   - the longest payloads in every state: [AC11](#every-state-slot-by-slot), [AC12](#every-state-slot-by-slot)
   - a label, a detail or a provider name past its maximum: [AC13](#every-state-slot-by-slot)
5. **VoiceOver announces the clock or a countdown each second** ([#517](https://github.com/dhruvsaxena1998/myna/issues/517), [Q9](questions.md)). Failure states:
   - the clock ticks while Listening or Recording shows: [AC48](#voiceover)
   - a countdown runs in Locked, Call ended or Transcribe: [AC48](#voiceover)
   - the shell is a live region: [AC49](#voiceover)

## Acceptance criteria

"The fixture" is the state table of *What changes*, each row in each style. "The worst-case fixture" is the same rows with the longest payloads: mic words of 60 characters, a provider name of 40 characters with Skip and the Off Mac chip, a clock past 60:00, and a title, hint and reason of 80 characters each. The page's selectors are in [design.md](design.md#selectors-the-tests-use).

### The two styles

| AC | Check | Criterion |
|---|---|---|
| AC1 | [test] | With `pill_style` stored as `orb`, as `card` or as an unknown value, `pill::look` returns the style `capsule` and the stored Position. Proved by: `src-tauri/src/pill.rs`, `a_stored_orb_or_card_reads_as_capsule`. |
| AC2 | [test] | `pill::set_look` returns an error for the style `orb` and for `card`, and the stored `pill_style` and `pill_place` stay as they were. It saves `capsule` and `wave`. Proved by: `src-tauri/src/pill.rs`, `set_look_refuses_orb_and_card`. |
| AC3 | [test] | With `pill_style` stored as `orb`, reading the look and saving it back with a new Position leaves `capsule` in the `setting` table's `pill_style` row. Proved by: `src-tauri/src/pill.rs`, `a_new_position_after_orb_stores_capsule`. |
| AC4 | [test] | In Settings › Voice typing › Pill, the Style menu has two options, Capsule then Waveform. Proved by: `tests/pill-settings.spec.ts`, `the Style menu offers Capsule and Waveform`. |
| AC5 | [test] | When `pill_look_get` or a `pill-look` event gives the style `orb` or `card`, the pill page draws Capsule. Proved by: `tests/pill.spec.ts`, `a look of orb or card draws as Capsule`. |
| AC6 | [reading] | The type `Style` is `"capsule" \| "wave"`, `STYLES` in Rust and in the UI lists `capsule` then `wave`, and no markup or CSS for Orb or Card is left in `src/lib/` or `src/routes/pill/`. |

### Every state, slot by slot

| AC | Check | Criterion |
|---|---|---|
| AC7 | [test] | In Capsule, each row of the fixture shows what the table says in each slot: the indicator's kind, the label's text, the detail's text, the time's kind, and the buttons by their accessible names in the table's order. A slot the table leaves empty is 0 points wide. Proved by: `tests/pill-states.spec.ts`, `capsule: each state shows the table's slots`. |
| AC8 | [test] | In Waveform, the rows Listening (hold and tap), Locked, Recording, Stop? and Paused show the badge and the trace and have an empty label slot. Writing and Cleaning up show the badge, the trace and their label. A muted recording has the detail "Muted", and every bar of its trace is 3 points high. Proved by: `tests/pill-states.spec.ts`, `wave: the voice states show the badge and the trace`. |
| AC9 | [test] | In Waveform, every other row of the fixture shows the same slots as in Capsule, with the small indicator, no badge and no trace. Proved by: `tests/pill-states.spec.ts`, `wave: the other states show the table's slots`. |
| AC10 | [test] | In Waveform, the trace is the same DOM element from Listening to Writing to Cleaning up. Proved by: `tests/pill-states.spec.ts`, `wave: the trace stays in place from Listening to Writing`. |
| AC11 | [test] | For each row of the worst-case fixture in each style, every text and every button is inside the pill, at least 3 points from its left and right edges, and nothing is drawn outside the window. Proved by: `tests/pill-states.spec.ts`, `the longest payloads stay inside the pill`. |
| AC12 | [test] | For each row of the worst-case fixture in each style, the pill is at most 480 points wide. Proved by: `tests/pill-states.spec.ts`, `no state is wider than 480 points`. |
| AC13 | [test] | A label wider than 160 points, a detail wider than 200 points and a provider name wider than 110 points are cut to that width and end in "…". The Off Mac chip of a cut provider name still shows in full. Proved by: `tests/pill-states.spec.ts`, `long text ends in an ellipsis`. |
| AC14 | [test] | The pill is 40 points high in every row of the fixture in Capsule, and 44 points high in every row in Waveform, the two hidden rows included. Proved by: `tests/pill-states.spec.ts`, `one row height per style`. |
| AC15 | [test] | In each row of the fixture that has buttons, the right edge of the last button is 6 points from the pill's right edge in Capsule and 7 points in Waveform. Proved by: `tests/pill-states.spec.ts`, `a trailing button sits at the style's inset`. |
| AC16 | [test] | In every row of the fixture in each style, the pill's text holds no emoji character, and each button with no words holds one `svg` icon. Proved by: `tests/pill-states.spec.ts`, `icons, never emoji`. |
| AC17 | [test] | The hidden recording pill shows only the glyph and has no button. A click on it with no drag shows Recording again. Proved by: `tests/meeting.spec.ts`, `the hidden pill is a row-height pill with the glyph, and a click opens it`. |
| AC18 | [test] | Each button of the fixture calls the backend command it calls today with the same arguments: thumbs up and thumbs down `feedback_set`, Fix it `dictation_fix`, Start notes `call_start`, close on Call detected `call_dismiss`, pause and resume `meeting_pause`, Stop? `call_stop`, Keep recording `call_keep`, Stop now `call_stop`, Local, the provider and Now `meeting_stt_choose`, Skip `meeting_stt_skip`, Open `meeting_open`, Try again `meeting_retry`. Proved by: `tests/pill-states.spec.ts`, `each button calls today's command`. |
| AC19 | [screenshot] | Capsule in each row of the fixture, beside the prototype's same state: the same sizes, corners, type, colours and icons. |
| AC20 | [screenshot] | Waveform in each row of the fixture, beside the prototype's same state: the same sizes, corners, type, colours and icons. |

### State changes

| AC | Check | Criterion |
|---|---|---|
| AC21 | [test] | With Reduce Motion off, on a change from Listening to Writing the pill's width read on each animation frame takes more than one frame to reach its new value, no frame's width is outside the range of the old and new widths by more than 4 points, and the pill's height is the same on every frame. Proved by: `tests/pill-states.spec.ts`, `a state change glides between widths`. |
| AC22 | [test] | A slot whose content is the same in two states keeps its DOM element across the change: the label from Added to Ask, and the time from Recording to Stop?. Proved by: `tests/pill-states.spec.ts`, `a slot that does not change keeps its place`. |
| AC23 | [test] | With `emulateMedia({ reducedMotion: 'reduce' })`, a change from Listening to Call ended reaches its final width within one animation frame. Proved by: `tests/pill-states.spec.ts`, `Reduce Motion: a state change is instant`. |
| AC24 | [test] | Reduce Motion is followed while the page is open: after `emulateMedia` turns it on with no reload, the next state change reaches its final width within one animation frame. Proved by: `tests/pill-states.spec.ts`, `Reduce Motion is followed live`. |
| AC25 | [test] | With Reduce Motion on, the record dot, the live dot, the spinner and the badge's marks run no CSS animation, and the Writing trace doesn't move. In Listening the newest bar of the trace still follows a `dictation-level` event. Proved by: `tests/pill-states.spec.ts`, `Reduce Motion: nothing pulses, and the live trace still moves`. |
| AC26 | [test] | The pill hides after the same times as today: Added after 1.6 s, Added without cleanup after 2.6 s, an error after 4 s, Ask after 4 s, 1.2 s after thumbs up, 4 s after thumbs down, at most 8 s while the pointer is over the buttons and 1.5 s after it leaves, and Notes saved after 8 s. Proved by: `tests/pill.spec.ts`, `the pill hides after the same times as today`. |

### Which state shows

| AC | Check | Criterion |
|---|---|---|
| AC27 | [test] | `shown()` returns the dictation state whenever a dictation state or the Ask shows, whatever the meeting state is. With no dictation state it returns, in this order: Call ended for a recording whose call is ending; the recording's state (Recording, Stop?, Paused, Hidden, Hidden paused); Call detected; Transcribe; the notes' state; nothing. One case for each pair of a dictation state (none, Listening, Writing, Cleaning up, Added, Added without cleanup, Error, Ask) and a meeting state (none, Call detected, Recording, Stop?, Paused, Hidden, Call ended, Transcribe, Writing up notes, Notes saved, Notes failed). Proved by: `tests/pill-state.node-test.mjs`, `each pair of a dictation state and a meeting state`. |
| AC28 | [test] | With `showPill` off, `shown()` returns nothing for a recording, Call ended for a recording whose call is ending, and Transcribe for a question. Proved by: `tests/pill-state.node-test.mjs`, `showPill off hides the recording and keeps the call ending and the question`. |
| AC29 | [reading] | `src/routes/pill/+page.svelte` picks the state to draw only by calling `shown()` from `src/lib/pillState.ts`. `shown()` reads no clock and nothing outside its arguments. |

### The click area and the glass

| AC | Check | Criterion |
|---|---|---|
| AC30 | [test] | While Ask shows, the `hits` of the last `pill_frame` contain the box of each thumbs button. After thumbs down they contain the pressed button and Fix it. Proved by: `tests/pill.spec.ts`, `the thumbs buttons are inside the click rects`. |
| AC31 | [test] | In each meeting row of the fixture in each style, once the pill has settled, the `hits` of the last `pill_frame` are one rect equal to the pill's box, within 1 point. Proved by: `tests/pill-states.spec.ts`, `a meeting pill's click rect is the pill`. |
| AC32 | [test] | When the recording's clock goes from 9:59 to 10:00 and the pill gets wider, a later `pill_frame` has the rect of the wider pill, and the Stop button's box is inside it. Proved by: `tests/meeting.spec.ts`, `the click rect follows the clock from 9:59 to 10:00`. |
| AC33 | [test] | The `hits` of the last `pill_frame` are empty once the pill has hidden, and in each dictation row of the fixture that has no buttons. Proved by: `tests/pill.spec.ts`, `no click rect when the pill has no buttons or is hidden`. |
| AC34 | [test] | With Reduce Motion off, every `pill_frame` sent while the pill slides in has the same `y` and `h` for the pill's rect as the one sent after it settled. Proved by: `tests/pill.spec.ts`, `the rects are layout coordinates, not moved by the slide`. |
| AC35 | [test] | With Reduce Motion off, while a width spring runs on a meeting pill the page sends more than one `pill_frame`, at most one per animation frame, and the last one equals the settled pill's box, within 1 point. Proved by: `tests/pill-states.spec.ts`, `the click rect follows a width spring, once per frame at most`. |
| AC36 | [test] | With Liquid Glass on, the `glass` of the last `pill_frame` is one rect: the settled pill's box, a radius of 20 in Capsule and 14 in Waveform, and `shown` true while the pill shows and false once it has hidden. With Liquid Glass off, `glass` is empty. Proved by: `tests/pill.spec.ts`, `Liquid Glass: the glass rect is the pill`. |
| AC37 | [test] | With Liquid Glass on and Reduce Motion off, on the change from Added to Ask every `pill_frame` sent before the pill settles has a glass rect as wide as the wider of the pill before and after the change, within 1 point. Proved by: `tests/pill.spec.ts`, `Liquid Glass: the glass is the larger size while the pill changes width`. |
| AC38 | [test] | The pill page never calls `pill_hit` or `glass_set`. Proved by: `tests/pill.spec.ts`, `the pill page reports only pill_frame`. |
| AC39 | [test] | In Rust, the pointer counts as over the pill when it is inside any one of several rects, and never when no rect is set. Proved by: `src-tauri/src/pill.rs`, `the_pointer_is_over_any_of_several_rects`. |
| AC40 | [test] | In Rust, `pill-hover` is due only when the window starts or stops taking the mouse: a pointer that moves from one rect to another gives no event. Proved by: `src-tauri/src/pill.rs`, `pill_hover_is_sent_only_when_the_window_starts_or_stops_taking_the_mouse`. |
| AC41 | [test] | In Rust, the poll starts when rects are set and no poll runs, doesn't start again while one runs (also when the rects were cleared and set again before the poll's next pass), and ends on the pass that finds no rect. Proved by: `src-tauri/src/pill.rs`, `the_poll_starts_once_and_ends_when_no_rect_is_set`. |
| AC42 | [reading] | `pill_frame` applies the click rects and the glass in the one call. It takes the look from memory and never locks the database. `look_set` refreshes that look before it sends `look`, and the app's setup fills it once. |
| AC43 | [reading] | In `look::glass`, a change in the number of rects keeps the glass views that stay: it removes only the extra views and adds only the missing ones. |
| AC44 | [reading] | `glass_set` and Settings' use of it are unchanged. `pill_hit` is gone from Rust, from `generate_handler!` and from `tests/tauri.ts`. |
| AC45 | [after apply] | In the installed app with Liquid Glass on: when the thumbs buttons appear after a dictation, and when a recording pill shows Stop?, the glass behind the pill doesn't fade out and in, and no glass shows past the pill's edge once it has settled. |
| AC46 | [after apply] | In the installed app, in each style: a click on thumbs up after a dictation rates it, and during a recording a click on hide, pause and stop each works. |

### VoiceOver

| AC | Check | Criterion |
|---|---|---|
| AC47 | [test] | The pill page has one element with `role="status"`. It is visually hidden, and its text is the shown state's words as [Q9](questions.md)'s option (c) defines them, for each row of the fixture in each style. It is empty when no pill shows. Proved by: `tests/pill-states.spec.ts`, `the status element says each state's words`. |
| AC48 | [test] | The status element's text doesn't change across 3 s of clock ticks in Listening, Locked, Recording, Call ended and Transcribe. Proved by: `tests/pill-states.spec.ts`, `the status text does not change with the clock`. |
| AC49 | [test] | The pill's shell has no `role="status"` and no `aria-live`. Its buttons keep today's accessible names: Good dictation, Bad dictation, Fix it, Hide recording pill, Pause recording, Resume recording, Stop recording, Stop recording now, Dismiss, and the words of each button that has words. Proved by: `tests/pill-states.spec.ts`, `the shell is not a live region and its buttons are named`. |
| AC50 | [after apply] | In the installed app with VoiceOver on, a dictation from Listening to Added is announced once per state, and the clock is not announced. |

### The Settings preview

| AC | Check | Criterion |
|---|---|---|
| AC51 | [test] | In each style, the Settings preview and the pill page's Listening (hold, the same shortcut) have the same width and height within 1 point, the same corner radius, the same background colour, the same font size and the same slots filled. Proved by: `tests/pill-settings.spec.ts`, `the preview draws the same as the pill`. |
| AC52 | [test] | The Waveform preview's trace is a still sample: its bars are not all one height, and their heights are the same 1 s later. Proved by: `tests/pill-settings.spec.ts`, `the Waveform preview shows a still sample trace`. |
| AC53 | [screenshot] | Settings › Voice typing › Pill with the preview in Capsule and in Waveform, light and dark. |

### What stays as it is

| AC | Check | Criterion |
|---|---|---|
| AC54 | [test] | In each style and at each Position, the pill keeps today's gaps inside the 720 × 100 window: 24 points to the bottom edge at the bottom Positions, 12 to the top edge at the top Positions, 24 to the right edge at the right Positions, and centred at the others. Proved by: `tests/pill.spec.ts`, `sits against the edges of its position, in both styles`. |
| AC55 | [test] | A press and a move of 4 points or more on a meeting pill, outside its buttons, calls `plugin:window\|start_dragging` once, and the page never calls `pill_drag`. Proved by: `tests/meeting.spec.ts`, `a drag on a meeting pill moves the window as today`. |
| AC56 | [test] | In onboarding, a `dictation` event with `{ state: "listening" }` marks the key test as heard. Proved by: `tests/onboarding.spec.ts`, `a listening event marks the key test as heard`. |
| AC57 | [test] | With Liquid Glass on at Glass opacity 0, 50 and 100, and with it off, the pill's fill is `rgb(28, 28, 30)` at today's opacity for that setting, its main words read at 4.5:1 over a white desktop and every other word and icon at 3:1, in each style, for Listening, Recording, Call detected, Call ended, Notes saved, Transcribe and Ask ([Q7](questions.md)). Proved by: `tests/pill-glass-contrast.spec.ts`, `the <state> pill reads over a white desktop`. |
| AC58 | [test] | The Listening detail draws the shortcut's keycaps, and a sided modifier keeps its small L or R. Proved by: `tests/pill.spec.ts`, `AC91: right ⌥ shows its R on the pill, and a key with no side none (Q51)`. |
| AC59 | [reading] | The change has no database migration and adds or renames no `setting` key. `tauri.conf.json` keeps the pill window at 720 × 100, and `pill::place` is unchanged. |
| AC60 | [reading] | The change has no `src/routes/prototype-pill/` folder and no `pill_drag` command. |
| AC61 | [reading] | The pages under `## Wiki pages` of [context.md](context.md#wiki-pages), `README.md` and `DESIGN.md`'s HUD pill entry say what the pill does after this change: the two styles, and the **Code:** line with the new files. |

## Out of scope

- The fixed 480 × 170 window, anchoring per Position, the pill on the screen of the focused window, and placing again on a Position or screen change: #577.
- `pill_drag`, the lift, the release poll and the clamp on drop: #578. A meeting pill drags as today.
- The live card, its lines and the "Live lines" row of the issue's table: #579. The pill still doesn't draw `dictation-lines`.
- The Settings preview's stage growing to 200 px: it grows for the card, so it goes with #579. The stage keeps its height.
- A picker of states in the Settings preview.
- One state source in Rust for the pill, snapping to edges, keeping a dragged spot, two windows, live meeting notes (#517, *Out of Scope*).
- The prototype's route and its controls. They stay on `prototype/pill-motion`.
- A tooltip on cut text: the window takes the mouse only over buttons (#517).

## Risk

Tier: **high**.

- High, *Concurrency*: the hit poll's `thread::spawn` and its `Mutex` move from `pill_hit` to `pill_frame`, and a new lock holds the look in memory.
- High, *Stored data*: `STYLES` changes which values of the `setting` key `pill_style` are read as they are and which are saved.
- Medium, *IPC*: the command `pill_frame` is added and `pill_hit` is removed.
- Medium, *Shared frontend state*: `src/lib/pillState.ts` and `src/lib/Pill.svelte` are used by the pill and the Settings routes.

## Assumptions

- A1: Waveform's 44-point row, with the 24-point gap below it or the 12-point gap above it, and a 480-point pill with the 24-point gap at the right, fit inside the 720 × 100 window at each Position. settled: `src-tauri/tauri.conf.json:117` (720 × 100), `src/routes/pill/+page.svelte:326` (the gaps: 24, 12 and 24), `src/lib/Pill.svelte:147` (today's Waveform is already 44 points high there).
- A2: A rect in layout coordinates (offsets summed up to the window, unscaled) is what Rust's inside test expects: CSS pixels from the window's top left. settled: `src-tauri/src/pill.rs:144`. The page never scrolls and the window is never zoomed, so the two are the same numbers.
- A3: The native Liquid Glass view takes a new frame on every animation frame, and a change from one rect to none and back, without a flicker. probe needed: on macOS 26 with Liquid Glass on, in a dev build, call `look::glass` for the pill window 60 times a second for 2 s with one rect whose width changes from 200 to 320 points, then with the rect's `shown` going false and true, and watch a screen recording for a flicker or a fade.
- A4: Svelte 5.56's `Spring` from `svelte/motion` moves in the Tauri WebKit view as it does in the prototype in a browser. probe needed: on `prototype/pill-motion`, run `pnpm tauri dev`, load `/prototype-pill` in a Tauri window, play the Dictation scenario, and check that the pill glides and the page's own counter stays at 55 fps or more.
- A5: Node runs `src/lib/pillState.ts` in `pnpm test:unit` with no build step, as long as the file has only erasable types and imports nothing from Svelte. settled: `tests/meetings.node-test.mjs:1` (it imports `../src/lib/meetings.ts` the same way).
- A6: Playwright runs every spec in WebKit with Reduce Motion on, so a test of the springs must turn it off first. settled: `playwright.config.ts:6`.
- A7: Stop? keeps the recording's mic words in the detail slot, though the issue's table shows "—" there. settled: `src/routes/pill/+page.svelte:249` (today Stop? changes only the button, and the words stay).
- A8: The Transcribe now row also offers Skip when the question offers it, though the issue's table lists only Now. settled: `src/routes/pill/+page.svelte:261` (today Skip shows whenever `choice.skip` is set, with or without a saved Endpoint).
