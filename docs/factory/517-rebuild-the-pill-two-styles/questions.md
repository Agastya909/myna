## Open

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

**Answer:** None applies beyond what the issue settles; each ruled out in one line below. (user, told in the round of Q4)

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
