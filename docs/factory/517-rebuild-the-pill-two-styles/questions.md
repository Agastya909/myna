## Open

### Q7: The prototype's greys and green against the readable-over-white rule of #506

**Blocking:** no — colour values only, and a later change is a few CSS values.

**Impact:** the grey words, the clock and the green check on the pill are hard to read over a white window when Glass opacity is at Clear — the user — normal use — a few CSS values.

Job #506 set a rule that `tests/pill-glass-contrast.spec.ts` enforces: over a white desktop the pill's main words read at 4.5:1, and every other word and icon at 3:1, also at the clear end of Glass opacity (fill 0.63). By a rough calculation, three of the prototype's colours fall under 3:1 there: the grey of the detail and the time (`rgba(245,245,247,.62)`, about 2.8:1; today's `--hud-2` at .72 gives about 3.2:1), the green check (`#30d158`, about 2.5:1) and the words of the Off Mac chip (about 3.0:1). Q3 says the prototype wins over the issue. It doesn't say the prototype wins over #506.

- (a) Keep #506's rule. Use the prototype's colours where they pass. Where one fails, use the nearest colour that passes: `--hud-2` for the grey words, and a lighter green and chip text picked by the contrast spec.
- (b) Use the prototype's colours as they are, and lower the contrast spec's floors to what they reach.

Recommendation: (a). #506 was a bug the owner reported, and the change from .62 to .72 is hard to see beside the prototype.

### Q8: The Off Mac chip on the Transcribe question

**Blocking:** no — a small mark on one state, and a later change is one line of markup.

**Impact:** with Local as the default, the Transcribe question doesn't say that the other choice sends audio off this Mac — the user — normal use — one line of markup.

Today the provider's button is followed by an icon in both orders: a cloud named "Sends audio off this Mac" for an [Endpoint](../../../GLOSSARY.md#ai) that is off-device, a laptop named "Stays on this Mac" for one on this Mac (#478). The prototype draws a text chip, "Off Mac", inside the provider's button, and only in its sample with the provider first. Its sample with Local first has a short provider name and no chip. The issue's table has the same two rows.

- (a) The chip is on the provider's button whenever the Endpoint is off-device, in either order. An Endpoint on this Mac gets no mark. The chip keeps the name "Sends audio off this Mac" for screen readers.
- (b) As the prototype's two samples: the chip only when the provider is first.
- (c) As (a), and an Endpoint on this Mac keeps today's laptop icon, "Stays on this Mac".

Recommendation: (a). `GLOSSARY.md` says an off-device feature carries its mark, and the worst case still fits in 480 points, because the order of the buttons doesn't change their total width.

### Q9: What the hidden status element says

**Blocking:** no — wording for VoiceOver only, and a later change is one function.

**Impact:** VoiceOver reads a half sentence, such as "Call ended, Stopping in", or leaves out a hint — the user, with VoiceOver on — normal use — one function.

The issue says the status element "holds only the state's words", and that the clock, the countdown and the trace are not announced. Two details lead into a countdown: "Adding in" before "12 s", and "Stopping in" before "30 s".

- (a) The label and the detail, as drawn.
- (b) The label only.
- (c) The label and the detail, without the two details that lead into a countdown ("Adding in", "Stopping in"). A state with no drawn label (Waveform's Listening, Recording and Paused, and the hidden pill) still says its label; the hidden pill says "Recording" or "Recording paused", as today. The shortcut's keys are said by name ("Release Option Space to paste").

Recommendation: (c). An error's hint and a fallback's reason are worth hearing, and a half sentence is not.

## Answered

### Q5: What the Waveform preview in Settings shows

**Answer:** 1. A fixed sample trace that doesn't move, as today's preview. Recommendation taken. (user)

Settings has no microphone input, so the Waveform preview of Listening needs levels from somewhere.

1. A fixed sample trace that doesn't move, as today's preview (`WAVE` in `src/lib/Pill.svelte`).
2. A simulated trace that moves like a voice, as in the prototype.

**Recommendation:** 1. A still sample trace: the preview shows the look, and a moving trace in Settings draws the eye away from the controls.

### Q4: The goal, in my words (slice 1)

**Answer:** Confirmed as written. (user)

- **Goal:** In every state, the pill draws inside today's window and every button on it takes clicks, also after the clock gets a new digit. It changes state on springs with no jump in size. It comes in two styles, Capsule and Waveform, built the same as the approved prototype on `prototype/pill-motion`, with line icons and no emoji. The Settings preview is the same component as the real pill.
- **Problem:** Long text is cut off, the thumbs buttons can fall outside the window, Stop can stop taking clicks after 10:00, the glass fades when buttons appear, Card's meeting pill shows only a warning icon, the preview doesn't look like the pill, and a state change swaps the whole pill at once.
- **Not asked (later slices):** the 480 × 170 window and anchoring per Position (#577), the focused screen and placing again on a Position or screen change (#577), the drag and its lift (#578; a meeting pill drags as today), and the live card with its lines (#579).
- **Unsure:** none.

### Q6: Coverage topics for slice 1

**Answer:** None applies beyond what the issue settles; each ruled out in one line below. (user)

- Empty, loading, error and first-run states: every one is a row of the issue's state table.
- Partial failure, crash or quit partway: the pill draws state only; a quit works as today.
- Data an older Myna wrote: a stored `orb` or `card` reads as `capsule`; keys and values `capsule`, `wave` stay; no database change.
- A second press or run while busy: nothing new can be pressed or be in progress; the states come from the same events as today.
- New states: none beyond the table's rows, which the issue and the prototype define in full.

### Q3: Build the same design as the prototype, with icons

**Answer:** The design to build is the approved prototype on `prototype/pill-motion` (route `/prototype-pill`): the same sizes, corners, type, colours, icons, springs and fades. Don't use emoji; use icons. (user)

The prototype draws every button and status mark as a line SVG icon (thumbs up, thumbs down, hide, pause, play, stop, close, check, warning), so "icons, not emoji" matches it. Where the prototype and the issue disagree, the prototype wins and the spec records the difference. Recorded in #576's *Shared decisions*.

### Q2: Slice into tickets?

**Answer:** These four slices; this job builds slice 1. (user)

Parent #576. Slice 1: the styles and the row (#517, this job). Slice 2: the window and placement (#577). Slice 3: the drag (#578). Slice 4: the live card and its lines (#579, which takes #542's slice 3). The signals: several outcomes that ship on their own, well over 10 acceptance criteria, and high-risk parts mixed with medium ones.

### Q1: The goal, in my words [superseded by Q4]

**Answer:** Confirmed without changes, then narrowed to slice 1 by Q2. (user)

- **Goal:** In every state, the pill fits inside its window and every button on it takes clicks. It changes size smoothly between states, comes in two clearly different styles, shows on the screen I work on, and can grow a card for the live lines of #280.
- **Problem:** as listed in the issue's *Problem Statement*.
- **Not asked:** one state source in Rust, snapping to edges, keeping a dragged spot, two windows, live meeting notes.
- **Unsure:** whether this job draws #518's lines; read as yes from the issue's comment. Now slice 4 (#579).
