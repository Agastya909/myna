## Open

### Q2: Slice into tickets?

**Blocking:** yes — it sets what this job builds
**Impact:** one job this size can't be built and reviewed in one session and one fix round, so it stalls or ships half-checked — the owner — normal use — cheap now, costly after the build starts

Signals: the issue has several outcomes that ship on their own (the row and styles, the window and placement, the drag, and the live lines that #542 moved here), well over 10 acceptance criteria, and it mixes high-risk parts (the stored `pill_style` values, screen and focus reads off the main thread, the drag's release poll) with medium ones. The issue's own *Further Notes* already give this order.

1. **The styles and the row.** Capsule and Waveform, the five slots on springs, every state of the table, text ending in "…", at most 480 points wide, `shown()` in `pillState.ts`, the status element, Reduce Motion, the Settings preview, `orb`/`card` read as `capsule`, and `pill_frame { hits, glass }` for the click and glass rects. Fixes the cut-off text, the 👍/👎 outside the window, Stop after 10:00, the glass fade, Card's meeting pill and the preview. Fits in today's 720 × 100 window. Risk high (a stored setting's values). Blocked by: nothing.
2. **The window and placement.** The fixed 480 × 170 window anchored per Position, the pill on the focused window's screen, placed again on a Position change and a screen change. Risk high (AX reads off the main thread, a screen notification). Blocked by: 1.
3. **The drag.** `pill_drag`, the lift, the release poll, the clamp on drop and on later widening. Risk high (a main-thread poll). Blocked by: 2.
4. **The live card and its lines.** The card above or below the row, up to three lines, the row stretching to it, drawing #518's lines event. Risk medium. Blocked by: 2 (and #518, closed).

**Recommendation:** these four slices; this job builds slice 1.

## Answered
