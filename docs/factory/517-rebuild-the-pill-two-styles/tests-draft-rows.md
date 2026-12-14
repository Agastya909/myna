| AC1 | [test] | `src-tauri/src/pill.rs`, `a_stored_orb_or_card_reads_as_capsule` | `STYLES` still holds orb and card, so `look` returns the stored `orb` |
| AC2 | [test] | `src-tauri/src/pill.rs`, `set_look_refuses_orb_and_card` | `set_look` accepts `orb` and `card` |
| AC3 | [test] | `src-tauri/src/pill.rs`, `a_new_position_after_orb_stores_capsule` | `look` returns `orb`, and saving it back stores `orb` |
| AC4 | [test] | `tests/pill-settings.spec.ts`, `the Style menu offers Capsule and Waveform` | the menu has four options |
| AC5 | [test] | `tests/pill.spec.ts`, `a look of orb or card draws as Capsule` | the page draws `.hud.orb`, not `.hud.capsule` |
| AC6 | [reading] | – | – |
| AC7 | [test] | `tests/pill-states.spec.ts`, `capsule: each state shows the table's slots` | the page has no `data-slot` or `data-kind` yet |
| AC8 | [test] | `tests/pill-states.spec.ts`, `wave: the voice states show the badge and the trace` | no `.badge` or `.trace` in the row of five slots |
| AC9 | [test] | `tests/pill-states.spec.ts`, `wave: the other states show the table's slots` | the page has no `data-slot` or `data-kind` yet |
| AC10 | [test] | `tests/pill-states.spec.ts`, `wave: the trace stays in place from Listening to Writing` | there is no `.trace` element, only `.trace i` bars inside today's wave |
| AC11 | [test] | `tests/pill-states.spec.ts`, `the longest payloads stay inside the pill` | the long Error row runs past the pill's edge today |
| AC12 | [test] | `tests/pill-states.spec.ts`, `no state is wider than 480 points` | today's Added without cleanup row is wider than 480 points |
| AC13 | [test] | `tests/pill-states.spec.ts`, `long text ends in an ellipsis` | no `[data-slot]` to find the cut text in |
| AC14 | [test] | `tests/pill-states.spec.ts`, `one row height per style` | the Hidden row is an upright bubble, not 40 points high |
| AC15 | [test] | `tests/pill-states.spec.ts`, `a trailing button sits at the style's inset` | the thumbs buttons are outside the pill, so the row has no buttons slot |
| AC16 | [test] | `tests/pill-states.spec.ts`, `icons, never emoji` | the thumbs buttons are outside the pill's row and the status marks have no `data-kind` |
| AC17 | [test] | `tests/meeting.spec.ts`, `the hidden pill is a row-height pill with the glyph, and a click opens it` | no glyph slot; the hidden pill is an upright bubble |
| AC18 | [test] | `tests/pill-states.spec.ts`, `each button calls today's command` | the provider's button has no Off Mac chip in its name yet |
| AC19 | [screenshot] | – | – |
| AC20 | [screenshot] | – | – |
| AC21 | [test] | `tests/pill-states.spec.ts`, `a state change glides between widths` | the pill's width jumps: no spring |
| AC22 | [test] | `tests/pill-states.spec.ts`, `a slot that does not change keeps its place` | no slots: the whole pill is swapped |
| AC23 | [test] | `tests/pill-states.spec.ts`, `Reduce Motion: a state change is instant` | the meeting pill is in a second spot, not the one pill |
| AC24 | [test] | `tests/pill-states.spec.ts`, `Reduce Motion is followed live` | the pill does not glide before the switch either, so the premise fails |
| AC25 | [test] | `tests/pill-states.spec.ts`, `Reduce Motion: nothing pulses, and the live trace still moves` | the Writing trace in Waveform still runs a CSS animation |
| AC26 | [test] | `tests/pill.spec.ts`, `the pill hides after the same times as today` | already true |
| AC27 | [test] | `tests/pill-state.node-test.mjs`, `each pair of a dictation state and a meeting state` | `shown` is a stub (`throw new Error("not built")`) |
| AC28 | [test] | `tests/pill-state.node-test.mjs`, `showPill off hides the recording and keeps the call ending and the question` | `shown` is a stub |
| AC29 | [reading] | – | – |
| AC30 | [test] | `tests/pill.spec.ts`, `the thumbs buttons are inside the click rects` | the page sends no `pill_frame` |
| AC31 | [test] | `tests/pill-states.spec.ts`, `a meeting pill's click rect is the pill` | the page sends `pill_hit`, not `pill_frame` |
| AC32 | [test] | `tests/meeting.spec.ts`, `the click rect follows the clock from 9:59 to 10:00` | no `data-kind=clock` and no `pill_frame` |
| AC33 | [test] | `tests/pill.spec.ts`, `no click rect when the pill has no buttons or has gone` | the page sends no `pill_frame` |
| AC34 | [test] | `tests/pill.spec.ts`, `the rects are layout coordinates, not moved by the slide` | the page sends no `pill_frame` |
| AC35 | [test] | `tests/pill-states.spec.ts`, `the click rect follows a width spring, once per frame at most` | the page sends no `pill_frame` |
| AC36 | [test] | `tests/pill.spec.ts`, `Liquid Glass: the glass rect is the pill` | the page sends `glass_set`, not `pill_frame` |
| AC37 | [test] | `tests/pill.spec.ts`, `Liquid Glass: the glass is the larger size while the pill changes width` | the page sends no `pill_frame` |
| AC38 | [test] | `tests/pill.spec.ts`, `the pill page reports only pill_frame` | the page sends `pill_hit` and `glass_set`, and no `pill_frame` |
| AC39 | [test] | `src-tauri/src/pill.rs`, `the_pointer_is_over_any_of_several_rects` | `over` is a stub (`todo!()`) |
| AC40 | [test] | `src-tauri/src/pill.rs`, `pill_hover_is_sent_only_when_the_window_starts_or_stops_taking_the_mouse` | `hover` is a stub |
| AC41 | [test] | `src-tauri/src/pill.rs`, `the_poll_starts_once_and_ends_when_no_rect_is_set` | `set` and `pass` are stubs |
| AC42 | [reading] | – | – |
| AC43 | [reading] | – | – |
| AC44 | [reading] | – | – |
| AC45 | [after apply] | – | – |
| AC46 | [after apply] | – | – |
| AC47 | [test] | `tests/pill-states.spec.ts`, `the status element says each state's words` | the page has two `role="status"` elements that hold the whole pill |
| AC48 | [test] | `tests/pill-states.spec.ts`, `the status text does not change with the clock` | two `role="status"` elements, each with the clock in it |
| AC49 | [test] | `tests/pill-states.spec.ts`, `the shell is not a live region and its buttons are named` | the shell is a `role="status"` live region |
| AC50 | [after apply] | – | – |
| AC51 | [test] | `tests/pill-settings.spec.ts`, `the preview draws the same as the pill` | the preview is not the pill's width and material |
| AC52 | [test] | `tests/pill-settings.spec.ts`, `the Waveform preview shows a still sample trace` | already true |
| AC53 | [screenshot] | – | – |
| AC54 | [test] | `tests/pill.spec.ts`, `sits against the edges of its position, in both styles` | already true |
| AC55 | [test] | `tests/meeting.spec.ts`, `a drag on a meeting pill moves the window as today` | already true |
| AC56 | [test] | `tests/onboarding.spec.ts`, `a listening event marks the key test as heard` | already true |
| AC57 | [test] | `tests/pill-glass-contrast.spec.ts`, ``<style>, <setting>: the <state> pill reads over a white desktop`` | the Listening key letters are grey with Liquid Glass off, and light with it on only in Capsule |
| AC58 | [test] | `tests/pill.spec.ts`, `AC91: right ⌥ shows its R on the pill, and a key with no side none (Q51)` | already true |
| AC59 | [reading] | – | – |
| AC60 | [reading] | – | – |
| AC61 | [reading] | – | – |
| AC62 | [test] | `tests/pill-states.spec.ts`, `the rects follow a new Position and a new style` | the page sends no `pill_frame` |
| AC63 | [test] | `tests/pill.spec.ts`, `Liquid Glass: a new tint re-dresses the glass, and turning it off takes the glass away` | a `look` event sends `glass_set`, not `pill_frame` |
| AC64 | [test] | `tests/pill.spec.ts`, `Liquid Glass: the glass follows a pill that gets narrower` | the page sends no `pill_frame` with a glass rect |
| AC65 | [test] | `tests/pill-states.spec.ts`, `a quick run of states settles on the last one` | the thumbs buttons are outside the pill: no buttons slot, no `pill_frame` |
| AC66 | [test] | `tests/pill-states.spec.ts`, `the pill keeps its state while it goes` | no `data-slot=label` to read: the pill is swapped |
| AC67 | [test] | `tests/pill-states.spec.ts`, `only the detail gives way at 480 points` | no `[data-slot]` to find the detail in |
| AC68 | [test] | `tests/pill-states.spec.ts`, `a pressed thumbs button takes no second press` | already true |
| AC69 | [test] | `tests/pill-states.spec.ts`, `hide, the first stop and close call no command` | the Hidden row has no glyph `data-kind` |