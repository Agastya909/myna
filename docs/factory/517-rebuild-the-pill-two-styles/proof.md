4 probes: 4 hold, 0 wrong, 0 unproven. Nothing needs the owner.

## Run 1

All four ran in one `pnpm tauri dev` build of this branch on macOS 27.0 (26A428), with temporary code that was removed afterwards: a `probe_tmp.rs` module in `src-tauri/src/` with the commands `probe_log` and `probe_glass` and a thread that took triggers from files in `.scratch/probes/ctl/`, plus a listener at the end of the pill page's script. `probe_glass(app, n, glass: Vec<look::Glass>, tint)` is a sync command shaped like the design's `pill_frame`: it logs `n`, counts any `n` lower than the last one, and calls `look::glass(&app, "pill", glass, tint)`. The pill window sat at the bottom Position (x 375, y 0, 720 × 100 points, scale 2), was never key, and another app ("Rex") was in front for A3, A9 and A10.

### A3: The native Liquid Glass view takes a new frame on every animation frame, and a change from one rect to none and back, without a flicker

**Result:** holds

- Probe: the pill page called `probe_glass` once per `requestAnimationFrame` for 6.2 s, with one rect (y 28, h 44, radius 20, centred) tinted opaque red (255, 0, 0, 255) so the glass shows in a recording. 0 to 2 s: its width swept 200 → 320 → 200 points once a second. 2 to 4 s: `shown` flipped every 0.4 s. 4 to 6 s: the list flipped between `[rect]` and `[]` every 0.4 s. A blue 12-point bar drawn by the page itself at y 80 had the same width and left edge on each frame, as a control. ffmpeg recorded the window's 1440 × 200 pixels at 60 fps. A script measured, per video frame, the red span on row 100 and the blue span on row 172. Run twice.
- Command: `ffmpeg -f avfoundation -capture_cursor 0 -framerate 60 -i "2:none" -t 9 -vf "crop=1440:200:750:1712" -c:v ffv1 a3-<run>.mkv`, then `python3 -I an2.py a3-<run>.mkv` and `python3 -I an.py a3-1.mkv`.
- Output, width phase:
  - Run 1: `width-phase frames=115 … glass==bar(±1pt)=115 glass!=bar=0`, `min glass span in width phase: 400` (200 points, never missing).
  - Run 2: the same numbers.
  - The glass had the page bar's width on every recorded frame, so it took each new frame in the same frame as the page's own drawing.
- Output, shown and count phases (run 1, the red level over the 12 frames after each change):
  - Every hide: `OFF red over next 12 frames: [0, 0, 0, 0, …]`, a one-frame cut.
  - Every show: `ON red over next 12 frames: [132, 120, 137, 148, 157, 163, 167, 169, 170, 170, 170, 170]`, a fade in over about 8 frames (0.13 s).
  - This was the same for `shown` and for `[]` ↔ `[rect]`. No frame dropped out or flashed back in the middle of a change.
- Note for the builder: a show fades in from alpha 0 and a hide is a cut, because `look::glass` (`src-tauri/src/look.rs:137`) calls `setHidden(!shown)` at once and animates only the alpha back in. The design's rule (`shown` false only once the pill has gone) fits this.

### A4: Svelte's `Spring` from `svelte/motion` moves in the Tauri WebKit view as it does in the prototype in a browser

**Result:** holds

- Probe: the prototype's two files, `git show origin/prototype/pill-motion:src/routes/prototype-pill/{+page.svelte,Morph.svelte}`, copied as they are into this branch's `src/routes/prototype-pill/`, with a few lines added to its script. Those lines played the Dictation scenario twice (at 0.8 s and 13.3 s), read `.shell`'s width on every frame, and logged once a second the page's own `fps` and `worst` counters, how many frames the width changed on, and the largest change in one frame. Myna's main window was sent to `/prototype-pill`, shown and focused. Installed Svelte is 5.57.3, not 5.56. The prototype branch asks for `^5.56.3` too.
- Command: `pnpm tauri dev`, then `touch .scratch/probes/ctl/proto`, then `grep "PROBE a4" dev.log`.
- Output:
  - `fps=60` in each second from t=3 to t=25, and `fps=57 worst=74ms` in second 2, while the page loaded. Second 1 shows `fps=0` because the counter's first second had not ended.
  - Each width change took many frames: `state=added shellW=90.3 widthFrames=60 maxStep=39.8px` (400 → 90 points over 60 frames), `state=lines1 shellW=399.8 widthFrames=41 maxStep=9.1px`, `state=ask shellW=154.0 widthFrames=42 maxStep=2.0px`.
  - `reduced=false focus=true` throughout. The pill glides on the springs rather than jumping.

### A9: `requestAnimationFrame` and `Spring` run on every frame in the real pill window, a non-key panel that ignores the mouse while another app is in front

**Result:** holds

- Probe: the `listen` trigger called `pill::listening(&app, true, "Alt+Space", 60, 1)`, so the real pill page showed Listening. One second later the page counted `requestAnimationFrame` callbacks and the steps of a `Spring` (stiffness 0.11, damping 0.86, target flipping between 0 and 300 every 0.7 s), and logged them once a second for 3 s. The pill window was the panel made by `pill::setup` (ignoring the mouse, never key). Another app was frontmost and stayed so. Run twice.
- Command: `osascript -e 'tell application "System Events" to get name of first application process whose frontmost is true'` (gave `Rex` before both runs), then `touch ctl/listen; touch ctl/a9`, then `grep "PROBE a9" dev.log`.
- Output:
  - Run 1: `a9 raf/s=60 spring-steps/s=60 worst=25ms vis=visible focus=false hud=true`, then two seconds of `raf/s=60 spring-steps/s=60 worst=18ms`.
  - Run 2: `raf/s=61`, `60`, `60`, all with `spring-steps/s=60 worst=18ms focus=false`.
  - The window frame line logged after each run: `visible=true key=false`.
  - A3's runs add to this: the same page counted 373 frames in 6.2 s with another app in front.

### A10: `pill_frame` calls reach Rust in the order the page sent them

**Result:** holds

- Probe: `probe_glass`, the sync stand-in for `pill_frame`, with a counter `n` the page increments for each call. Every call logged `ORDER-BACK` when `n` was not above the last `n` received. The runs were A3's two (one call per frame during the width, show and count changes), then 3 stress runs that sent 5 calls in each `requestAnimationFrame` for 6.2 s. Every 200th call also logged whether the command ran on the main thread.
- Command: `touch ctl/a3` (twice) and `touch ctl/a3stress` (three times), then `grep "summary\|ORDER-BACK\|order n" dev.log`.
- Output:
  - A3's runs: `PROBE summary count=374 back=0 last=374`, twice.
  - The stress runs: `PROBE summary count=1866 back=0 last=1866`, three times.
  - `PROBE order n=200 count=200 back=0 main_thread=true`.
  - 6,346 calls, none out of order.
- Why it holds: Tauri 2.12.5 runs a command without `async` inline, in the `ipc://` scheme handler (`tauri-macros` 2.7.4, `command/wrapper.rs`, `body_blocking`), and that handler runs on the main thread. So `pill_frame` must stay a sync `fn`. An `async fn`, or `#[tauri::command(async)]`, runs on the async runtime, and this probe doesn't cover it.
- A probe mistake, not counted: in a first app session a hot reload left two copies of the probe listener, which sent two interleaved counters (`ORDER-BACK n=5 after 5`). A fresh app session gave the clean numbers above.
