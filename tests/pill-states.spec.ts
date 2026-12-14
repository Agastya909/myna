import { expect, test, type Page } from "./coverage";
import { box, buttonNames, calls, eachRow, emit, fresh, frames, hud, instrument, lastFrame, norm, openPill, readSlot, rows, sample, settle, slot, squash, STYLES, type Row, type StyleName } from "./pill-fixture";

// #517: the pill's states, slot by slot (spec.md, the state table). Reduce Motion is on unless a test turns it off (A6).
test.setTimeout(240_000);
const byName = (name: string, o: Parameters<typeof rows>[0] = {}) => rows(o).find((r) => r.name === name)!;
const contains = (outer: number[], b: { x: number; y: number; width: number; height: number }, tol = 1) =>
  outer[0] <= b.x + tol && outer[1] <= b.y + tol && outer[0] + outer[2] >= b.x + b.width - tol && outer[1] + outer[3] >= b.y + b.height - tol;

// ---- AC7, AC8, AC9: the slots of each row

async function expectSlots(page: Page, r: Row) {
  const [indicator, label, detail, time] = await Promise.all(["indicator", "label", "detail", "time"].map((s) => readSlot(page, s)));
  expect(indicator.kind, "indicator").toBe(r.indicator);
  expect(norm(label.text), "label").toBe(r.label);
  expect(squash(detail.text), "detail").toBe(squash(r.detail));
  expect(time.kind, "time").toBe(r.time);
  if (!r.label) expect(label.width, "an empty label slot is 0 wide").toBeLessThan(0.5);
  if (!r.detail) expect(detail.width, "an empty detail slot is 0 wide").toBeLessThan(0.5);
  if (!r.time) expect(time.width, "an empty time slot is 0 wide").toBeLessThan(0.5);
  if (!r.buttons.length) expect((await readSlot(page, "buttons")).width, "an empty buttons slot is 0 wide").toBeLessThan(0.5);
  expect(await buttonNames(page), "buttons").toEqual(r.buttons);
}

test("capsule: each state shows the table's slots", async ({ page }) => {
  await openPill(page);
  await eachRow(page, "capsule", {}, (r) => expectSlots(page, r));
});

test("wave: the other states show the table's slots", async ({ page }) => {
  await openPill(page, { style: "wave" });
  await eachRow(page, "wave", {}, async (r) => {
    if (r.voice) return;
    await expectSlots(page, r);
    expect(await page.locator(".spot.on .hud .badge, .spot.on .hud .trace").count(), "no badge and no trace").toBe(0);
  });
});

test("wave: the voice states show the badge and the trace", async ({ page }) => {
  await openPill(page, { style: "wave" });
  const voice = ["Listening, hold", "Listening, tap", "Locked, last 30 s", "Recording", "Stop?", "Paused", "Paused, Stop?", "Writing", "Cleaning up"];
  await eachRow(page, "wave", {}, async (r) => {
    if (!voice.includes(r.name)) return;
    await expect(hud(page).locator(".badge")).toHaveCount(1);
    await expect(hud(page).locator(".trace")).toHaveCount(1);
    const writing = r.name === "Writing" || r.name === "Cleaning up";
    expect(norm((await readSlot(page, "label")).text), "label").toBe(writing ? r.label : "");
    expect((await readSlot(page, "label")).width > 0.5, "label slot").toBe(writing);
    expect((await readSlot(page, "detail")).width, "detail slot is empty").toBeLessThan(0.5);
    if (r.name.startsWith("Locked")) expect((await readSlot(page, "time")).kind).toBe("left");
  });
  // Mic words don't show in Waveform: "Mic live" is on the status element only.
  await fresh(page, "wave");
  await byName("Recording").play(page);
  await settle(page);
  await expect(hud(page)).not.toContainText("Mic live");
  const liveBadge = await page.locator(".spot.on .hud .badge").evaluate((b) => getComputedStyle(b).backgroundColor);
  // A muted recording: "Muted" as the detail, a grey badge and a flat trace, also while Stop? shows.
  const muted = async () => emit(page, "meeting", { started: (await page.evaluate(() => Date.now())) - 5000, mic: "muted", words: "Muted" });
  await fresh(page, "wave");
  await muted();
  await settle(page);
  expect(norm((await readSlot(page, "detail")).text)).toBe("Muted");
  expect(await page.locator(".spot.on .hud .badge").evaluate((b) => getComputedStyle(b).backgroundColor)).not.toBe(liveBadge);
  const flat = () => page.locator(".spot.on .hud .trace i").evaluateAll((bars) => bars.map((b) => Math.round(b.getBoundingClientRect().height * 10) / 10));
  expect((await flat()).length).toBeGreaterThan(0);
  expect((await flat()).every((h) => h === 3), "every bar 3 points high").toBe(true);
  await page.getByRole("button", { name: "Stop recording", exact: true }).click();
  await settle(page);
  expect(norm((await readSlot(page, "detail")).text)).toBe("Muted");
  expect((await flat()).every((h) => h === 3)).toBe(true);
  // A press on pause: drawn as Paused, with no detail, before the backend answers (Q22).
  await page.getByRole("button", { name: "Pause recording" }).click();
  await settle(page);
  expect(norm((await readSlot(page, "label")).text) || "").toBe("");
  expect((await readSlot(page, "detail")).width).toBeLessThan(0.5);
  await expect(page.getByRole("button", { name: "Resume recording" })).toBeVisible();
  expect(await calls(page, "meeting_pause")).toEqual([{ paused: true }]);
});

test("wave: the trace stays in place from Listening to Writing", async ({ page }) => {
  await openPill(page, { style: "wave" });
  await byName("Listening, hold").play(page);
  await settle(page);
  await expect(hud(page).locator(".trace")).toHaveCount(1);
  await page.evaluate(() => ((document.querySelector(".spot .hud .trace") as any).__same = true));
  for (const state of ["writing", "cleaning"]) {
    await emit(page, "dictation", { state });
    await settle(page);
    await expect(hud(page).locator(".trace")).toHaveCount(1);
    expect(await page.evaluate(() => (document.querySelector(".spot .hud .trace") as any)?.__same === true), `the trace in ${state}`).toBe(true);
  }
});

// ---- AC11 to AC16: sizes

const inside = (page: Page) =>
  page.evaluate(() => {
    const h = document.querySelector(".spot.on .hud")!.getBoundingClientRect();
    const bad: string[] = [];
    const clipped = (el: Element) => {
      let r = el.getBoundingClientRect();
      for (let a = el.parentElement; a && a !== document.querySelector(".spot.on .hud")!.parentElement; a = a.parentElement) {
        const o = getComputedStyle(a).overflowX;
        if (o === "hidden" || o === "clip") {
          const c = a.getBoundingClientRect();
          r = new DOMRect(Math.max(r.left, c.left), r.top, Math.max(0, Math.min(r.right, c.right) - Math.max(r.left, c.left)), r.height);
        }
      }
      return r;
    };
    const check = (el: Element, what: string, r: DOMRect, inset: number) => {
      if (r.left < h.left + inset - 0.5 || r.right > h.right - inset + 0.5) bad.push(`${what} ${el.textContent?.trim().slice(0, 20) ?? ""} at ${r.left.toFixed(1)}..${r.right.toFixed(1)} in ${h.left.toFixed(1)}..${h.right.toFixed(1)}`);
      if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < -0.5 || r.bottom > innerHeight + 0.5) bad.push(`${what} outside the window`);
    };
    document.querySelectorAll(".spot.on .hud [data-slot]").forEach((s) => check(s, "slot", s.getBoundingClientRect(), 0));
    document.querySelectorAll(".spot.on .hud button, .spot.on .hud svg, .spot.on .hud kbd, .spot.on .hud .chip, .spot.on .hud .badge").forEach((el) => {
      if (el.getBoundingClientRect().width > 0) check(el, el.tagName.toLowerCase(), el.getBoundingClientRect(), 3);
    });
    document.querySelectorAll(".spot.on .hud [data-slot] *").forEach((el) => {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      if (own && !el.closest(".sr-only")) check(el, "text", clipped(el), 3);
    });
    return bad;
  });

test("the longest payloads stay inside the pill", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 100 }); // the pill window (tauri.conf.json)
  await openPill(page);
  for (const style of STYLES) await eachRow(page, style, { worst: true }, async () => expect(await inside(page)).toEqual([]));
});

test("no state is wider than 480 points", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 100 });
  await openPill(page);
  for (const style of STYLES)
    await eachRow(page, style, { worst: true }, async () => expect((await box(page)).width).toBeLessThanOrEqual(480.5));
});

test("long text ends in an ellipsis", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 100 });
  await openPill(page);
  // The element of a slot that cuts its text with "…", and how wide it is.
  const cut = (name: string, selector = "*") =>
    page.evaluate(([n, sel]) => {
      const s = document.querySelector(`.spot.on .hud [data-slot="${n}"]`)!;
      const el = [s, ...s.querySelectorAll(sel)].find((e) => getComputedStyle(e).textOverflow === "ellipsis") as HTMLElement | undefined;
      return el ? { width: el.getBoundingClientRect().width, cut: el.scrollWidth > el.clientWidth + 0.5 } : null;
    }, [name, selector]);
  for (const style of STYLES) {
    await fresh(page, style);
    await byName("Error", { worst: true }).play(page);
    await settle(page);
    const label = await cut("label");
    expect(label, `${style} label cut`).toMatchObject({ cut: true });
    expect(label!.width).toBeLessThanOrEqual(160.5);
    const detail = await cut("detail");
    expect(detail, `${style} detail cut`).toMatchObject({ cut: true });
    expect(detail!.width).toBeLessThanOrEqual(200.5);
    // The provider's name is cut at 110 points, and its Off Mac chip shows in full.
    await fresh(page, style);
    await byName("Transcribe, Local first", { worst: true }).play(page);
    await settle(page);
    const prov = await page.evaluate(() => {
      const p = [...document.querySelectorAll<HTMLElement>(".spot.on .hud [data-slot=buttons] *")].find((e) => getComputedStyle(e).textOverflow === "ellipsis");
      const chip = document.querySelector<HTMLElement>(".spot.on .hud .chip");
      return { name: p ? { width: p.getBoundingClientRect().width, cut: p.scrollWidth > p.clientWidth + 0.5 } : null, chip: chip ? { text: chip.textContent?.trim(), full: chip.scrollWidth <= chip.clientWidth + 0.5, w: chip.getBoundingClientRect().width } : null };
    });
    expect(prov.name, `${style} provider name`).toMatchObject({ cut: true });
    expect(prov.name!.width).toBeLessThanOrEqual(110.5);
    expect(prov.chip).toMatchObject({ text: "Off Mac", full: true });
    expect(prov.chip!.w).toBeGreaterThan(0);
  }
  // Capsule's Listening hint has no 200-point maximum: the worst-case shortcut shows in full, keycaps included.
  await fresh(page, "capsule");
  await byName("Listening, hold", { worst: true }).play(page);
  await settle(page);
  expect(await cut("detail")).toBeNull();
  expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>(".spot.on .hud [data-slot=detail] *")].every((e) => e.scrollWidth <= e.clientWidth + 0.5))).toBe(true);
  expect(await page.locator(".spot.on .hud [data-slot=detail] kbd").count()).toBeGreaterThan(0);
  expect(await inside(page)).toEqual([]);
});

test("only the detail gives way at 480 points", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 100 });
  await openPill(page);
  const widths = (name: string) => Promise.all(["label", "time", "buttons"].map(async (s) => (await readSlot(page, s)).width));
  let squeezed = 0;
  for (const style of STYLES)
    for (const long of rows({ worst: true })) {
      if (long.name.startsWith("Listening") || long.name.startsWith("Locked") || !long.detail) continue; // the Listening hint isn't cut (Q12)
      await fresh(page, style);
      await long.play(page);
      await settle(page);
      const cut = await page.evaluate(() => {
        const s = document.querySelector(".spot.on .hud [data-slot=detail]")!;
        const el = [s, ...s.querySelectorAll("*")].find((e) => getComputedStyle(e).textOverflow === "ellipsis") as HTMLElement | undefined;
        return el ? { width: el.getBoundingClientRect().width, cut: el.scrollWidth > el.clientWidth + 0.5 } : null;
      });
      if (!cut?.cut) continue; // the detail got all it asked for: nothing to check
      squeezed++;
      const hudW = (await box(page)).width;
      expect(Math.abs(hudW - 480) <= 1 || Math.abs(cut.width - 200) <= 1, `${style} ${long.name}: 480 wide, or 200 for the detail (pill ${hudW}, detail ${cut.width})`).toBe(true);
      const worstWidths = await widths(long.name);
      await fresh(page, style);
      await byName(long.name, { worst: true, short: true }).play(page);
      await settle(page);
      const shortWidths = await widths(long.name);
      worstWidths.forEach((w, i) => expect(Math.abs(w - shortWidths[i]), `${style} ${long.name}: slot ${["label", "time", "buttons"][i]}`).toBeLessThanOrEqual(1));
    }
  expect(squeezed, "some worst-case row must squeeze its detail").toBeGreaterThan(0);
});

test("one row height per style", async ({ page }) => {
  await openPill(page);
  for (const style of STYLES) await eachRow(page, style, {}, async () => expect((await box(page)).height).toBeCloseTo(style === "capsule" ? 40 : 44, 0));
});

test("a trailing button sits at the style's inset", async ({ page }) => {
  await openPill(page);
  for (const style of STYLES)
    await eachRow(page, style, {}, async (r) => {
      if (!r.buttons.length) return;
      const edge = await page.evaluate(() => {
        const bs = document.querySelectorAll<HTMLElement>(".spot.on .hud [data-slot=buttons] button");
        return document.querySelector(".spot.on .hud")!.getBoundingClientRect().right - bs[bs.length - 1].getBoundingClientRect().right;
      });
      expect(edge).toBeCloseTo(style === "capsule" ? 6 : 7, 0);
    });
});

test("icons, never emoji", async ({ page }) => {
  await openPill(page);
  const iconOnly = ["Good dictation", "Bad dictation", "Hide recording pill", "Pause recording", "Resume recording", "Stop recording", "Dismiss"];
  for (const style of STYLES)
    await eachRow(page, style, {}, async (r) => {
      const found = await page.evaluate(() => {
        const text = [...document.querySelectorAll(".spot.on .hud")].map((h) => h.textContent).join("");
        const bare = [...document.querySelectorAll<HTMLElement>(".spot.on .hud button")].filter((b) => !b.textContent!.trim());
        const mark = document.querySelectorAll(".spot.on .hud [data-slot=indicator] [data-kind=check] svg, .spot.on .hud [data-slot=indicator] [data-kind=warn] svg").length;
        return { emoji: text.match(/\p{Extended_Pictographic}/gu) ?? [], bare: bare.map((b) => b.querySelectorAll("svg").length), mark };
      });
      expect(found.emoji).toEqual([]);
      expect(found.bare.length, "every button without words is in the pill's row").toBe(r.buttons.filter((n) => iconOnly.includes(n)).length);
      for (const n of found.bare) expect(n, "a button with no words holds one svg").toBe(1);
      expect(found.mark, "a status mark is one line icon").toBe(r.indicator === "check" || r.indicator === "warn" ? 1 : 0);
    });
});

// ---- AC18, AC68, AC69: what the buttons do

test("each button calls today's command", async ({ page }) => {
  await openPill(page);
  const press = async (rowName: string, button: string, cmd: string, args: unknown) => {
    await fresh(page, "capsule");
    await byName(rowName).play(page);
    await settle(page);
    await page.getByRole("button", { name: button, exact: true }).click();
    expect((await calls(page, cmd)).at(-1) ?? "not called", `${button} calls ${cmd}`).toEqual(args ?? {}); // invoke(cmd) sends {}
  };
  await press("Ask", "Good dictation", "feedback_set", { trace: 7, rating: "up", corrected: null });
  await press("Ask", "Bad dictation", "feedback_set", { trace: 7, rating: "down", corrected: null });
  await press("After thumbs down", "Fix it", "dictation_fix", { trace: 7 });
  await press("Call detected", "Start notes", "call_start", undefined);
  await press("Call detected", "Dismiss", "call_dismiss", undefined);
  await press("Recording", "Pause recording", "meeting_pause", { paused: true });
  await press("Paused", "Resume recording", "meeting_pause", { paused: false });
  await press("Stop?", "Stop recording now", "call_stop", undefined);
  await press("Call ended", "Keep recording", "call_keep", undefined);
  await press("Call ended", "Stop now", "call_stop", undefined);
  await press("Transcribe, Local first", "Local, default", "meeting_stt_choose", { id: 12, endpoint: false });
  await press("Transcribe, Local first", "Whisper Sends audio off this Mac", "meeting_stt_choose", { id: 12, endpoint: true });
  await press("Transcribe now", "Transcribe now, default", "meeting_stt_choose", { id: 12, endpoint: false });
  await press("Transcribe, Local first", "Skip", "meeting_stt_skip", { id: 12 });
  await press("Notes saved", "Open", "meeting_open", { id: 7 });
  await press("Notes failed", "Try again", "meeting_retry", { id: 7 });
});

test("a pressed thumbs button takes no second press", async ({ page }) => {
  await openPill(page);
  for (const [rowName, button] of [["After thumbs up", "Good dictation"], ["After thumbs down", "Bad dictation"]] as const) {
    await fresh(page, "capsule");
    await byName(rowName).play(page);
    await settle(page);
    const pressed = page.getByRole("button", { name: button, exact: true });
    await expect(pressed).toBeDisabled();
    const before = (await calls(page, "feedback_set")).length;
    expect(before).toBe(1);
    await pressed.click({ force: true });
    expect((await calls(page, "feedback_set")).length, rowName).toBe(before);
  }
});

test("hide, the first stop and close call no command", async ({ page }) => {
  await page.clock.install();
  await openPill(page);
  const quiet = async () => {
    for (const c of ["call_stop", "meeting_pause", "call_dismiss", "meeting_open", "meeting_retry"]) expect(await calls(page, c), c).toEqual([]);
  };
  // Hide shows the Hidden row.
  await fresh(page, "capsule");
  await byName("Recording").play(page);
  await settle(page);
  await page.getByRole("button", { name: "Hide recording pill" }).click();
  await settle(page);
  expect((await readSlot(page, "indicator")).kind).toBe("glyph");
  await quiet();
  // The first press on stop shows Stop? and calls nothing; it goes back after 3 s, also while paused.
  for (const rowName of ["Recording", "Paused"]) {
    await fresh(page, "capsule");
    await byName(rowName).play(page);
    await settle(page);
    await page.getByRole("button", { name: "Stop recording", exact: true }).click();
    await expect(page.getByRole("button", { name: "Stop recording now" })).toBeVisible();
    await quiet();
    await page.clock.runFor(3500);
    await expect(page.getByRole("button", { name: "Stop recording", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Stop recording now" })).toHaveCount(0);
    await quiet();
  }
  // Close on Notes saved and on Notes failed makes the pill go.
  for (const rowName of ["Notes saved", "Notes failed"]) {
    await fresh(page, "capsule");
    await byName(rowName).play(page);
    await settle(page);
    await page.getByRole("button", { name: "Dismiss" }).click();
    await expect(page.locator(".spot.on")).toHaveCount(0);
    await quiet();
  }
});

// ---- AC21 to AC25, AC65, AC66: motion

test("a state change glides between widths", async ({ page }) => {
  await openPill(page, { motion: "no-preference" });
  await byName("Listening, hold").play(page);
  await settle(page);
  const before = (await box(page)).width;
  const got = await sample(page, [["dictation", { state: "writing" }]], 900);
  const after = got.at(-1)!.w;
  expect(Math.abs(after - before), "the widths differ").toBeGreaterThan(20);
  const [lo, hi] = [Math.min(before, after) - 4, Math.max(before, after) + 4];
  for (const f of got) expect(f.w >= lo && f.w <= hi, `width ${f.w} stays between ${before} and ${after}`).toBe(true);
  const reached = got.findIndex((f) => Math.abs(f.w - after) < 1);
  expect(reached, "more than one frame to arrive").toBeGreaterThan(1);
  for (const f of got) expect(Math.abs(f.h - got[0].h), "the height never moves").toBeLessThan(0.01);
});

test("a slot that does not change keeps its place", async ({ page }) => {
  await openPill(page);
  const tag = (name: string) => page.evaluate((n) => document.querySelectorAll(`.spot .hud [data-slot="${n}"] *`).forEach((e) => ((e as any).__kept = true)), name);
  const kept = (name: string) => page.evaluate((n) => { const all = [...document.querySelectorAll(`.spot .hud [data-slot="${n}"] *`)]; return { n: all.length, every: all.every((e) => (e as any).__kept === true) }; }, name);
  await emit(page, "dictation", { state: "added" });
  await settle(page);
  await tag("label");
  await emit(page, "dictation-ask", 7);
  await settle(page);
  expect(norm((await readSlot(page, "label")).text)).toBe("Added");
  expect(await kept("label")).toMatchObject({ every: true });
  expect((await kept("label")).n).toBeGreaterThan(0);
  await fresh(page, "capsule");
  await byName("Recording").play(page);
  await settle(page);
  await tag("time");
  await page.getByRole("button", { name: "Stop recording", exact: true }).click();
  await settle(page);
  await expect(page.getByRole("button", { name: "Stop recording now" })).toBeVisible();
  expect(await kept("time")).toMatchObject({ every: true });
  expect((await kept("time")).n).toBeGreaterThan(0);
});

test("Reduce Motion: a state change is instant", async ({ page }) => {
  await openPill(page);
  await byName("Listening, hold").play(page);
  await emit(page, "meeting", { started: Date.now() - 60_000, mic: null, words: "Mic live" });
  await emit(page, "call", { state: "ending", at: Date.now() + 30_000 });
  await settle(page);
  const before = (await box(page)).width;
  const got = await sample(page, [["dictation", { state: "idle" }]], 500); // the dictation goes: Call ended shows
  const final = got.at(-1)!.w;
  expect(Math.abs(final - before)).toBeGreaterThan(5);
  expect(Math.abs(got[1].w - final), "the final width one frame after the change").toBeLessThan(1);
});

test("Reduce Motion is followed live", async ({ page }) => {
  await openPill(page, { motion: "no-preference" });
  await byName("Listening, hold").play(page);
  await settle(page);
  // With Reduce Motion off the pill glides: it takes more than one frame to arrive.
  const first = await sample(page, [["dictation", { state: "writing" }]], 800);
  expect(first.findIndex((f) => Math.abs(f.w - first.at(-1)!.w) < 1), "a glide before the switch").toBeGreaterThan(1);
  await emit(page, "dictation", { state: "listening", hold: true, key: "Alt+Space", limit: 300 });
  await settle(page);
  await page.emulateMedia({ reducedMotion: "reduce" }); // no reload
  await page.waitForTimeout(100);
  const before = (await box(page)).width;
  const got = await sample(page, [["dictation", { state: "writing" }]], 500);
  const final = got.at(-1)!.w;
  expect(Math.abs(final - before)).toBeGreaterThan(20);
  expect(Math.abs(got[1].w - final), "instant once Reduce Motion is on").toBeLessThan(1);
});

test("Reduce Motion: nothing pulses, and the live trace still moves", async ({ page }) => {
  await openPill(page, { style: "wave" });
  const running = () =>
    page.evaluate(() => [...document.querySelectorAll<HTMLElement>(".spot.on .hud, .spot.on .hud *")].filter((e) => getComputedStyle(e).animationName !== "none").map((e) => e.className?.toString() || e.tagName));
  for (const style of STYLES)
    await eachRow(page, style, {}, async (r) => {
      if (["Recording", "Paused", "Writing", "Cleaning up", "Transcribe, Local first", "Writing up notes", "Call ended", "Call detected"].includes(r.name)) expect(await running(), `${style} ${r.name}`).toEqual([]);
    });
  await fresh(page, "wave");
  await byName("Writing").play(page);
  await settle(page);
  const bars = () => page.locator(".spot.on .hud .trace i").evaluateAll((b) => b.map((x) => x.getBoundingClientRect().height));
  const first = await bars();
  await page.waitForTimeout(400);
  expect(await bars(), "the Writing trace doesn't move").toEqual(first);
  await fresh(page, "wave");
  await byName("Listening, hold").play(page);
  await settle(page);
  const last = () => page.locator(".spot.on .hud .trace i").last().evaluate((b) => b.getBoundingClientRect().height);
  const quiet = await last();
  await emit(page, "dictation-level", 1);
  await expect.poll(last).toBeGreaterThan(quiet + 2);
});

test("a quick run of states settles on the last one", async ({ page }) => {
  await openPill(page, { motion: "no-preference" });
  await instrument(page);
  await emit(page, "dictation", { state: "listening", hold: true, key: "Alt+Space", limit: 300 });
  await page.waitForTimeout(50);
  await emit(page, "dictation", { state: "writing" });
  await page.waitForTimeout(50);
  await emit(page, "dictation", { state: "added" });
  await page.waitForTimeout(50);
  await emit(page, "dictation-ask", 7);
  await page.waitForTimeout(1500);
  await settle(page);
  const slots = await page.evaluate(() => [...document.querySelectorAll(".spot.on .hud [data-slot]")].map((s) => ({ n: (s as HTMLElement).dataset.slot, kids: s.children.length, text: s.textContent!.trim() })));
  for (const s of slots) expect(s.kids, `slot ${s.n} holds one content element`).toBeLessThanOrEqual(1);
  expect(await buttonNames(page)).toEqual(["Good dictation", "Bad dictation"]);
  const text = norm(await hud(page).innerText());
  expect(text).not.toMatch(/Listening|Writing/);
  const w = (await box(page)).width;
  const f = await lastFrame(page);
  for (const name of ["Good dictation", "Bad dictation"]) {
    const b = (await page.getByRole("button", { name, exact: true }).boundingBox())!;
    expect(f!.hits.some((r) => contains(r, b)), `${name} inside the last hits`).toBe(true);
  }
  await fresh(page, "capsule"); // Ask alone
  await emit(page, "dictation", { state: "added" });
  await emit(page, "dictation-ask", 7);
  await page.waitForTimeout(1200);
  await settle(page);
  expect(Math.abs(w - (await box(page)).width)).toBeLessThanOrEqual(1);
});

test("the pill keeps its state while it goes", async ({ page }) => {
  await openPill(page, { motion: "no-preference" });
  await emit(page, "dictation", { state: "added" });
  await settle(page);
  const width = (await box(page)).width;
  const got = await page.evaluate(async () => {
    const eff = (el: Element | null) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
    const out: { o: number; label: string; w: number }[] = [];
    const t0 = performance.now();
    await new Promise<void>((done) => {
      const tick = () => {
        const h = document.querySelector(".spot .hud");
        out.push({ o: eff(h), label: (h?.querySelector('[data-slot="label"]')?.textContent ?? "").trim(), w: h?.getBoundingClientRect().width ?? 0 });
        if (performance.now() - t0 > 3200 || (out.at(-1)!.o < 0.001 && out.length > 30)) done();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    return out;
  });
  expect(got.at(-1)!.o, "the pill went").toBeLessThan(0.001);
  for (const f of got.filter((f) => f.o > 0.001)) {
    expect(f.label).toBe("Added");
    expect(Math.abs(f.w - width)).toBeLessThanOrEqual(1);
  }
});

// ---- AC31, AC35, AC62: the click rects of the meeting pills

test("a meeting pill's click rect is the pill", async ({ page }) => {
  await openPill(page);
  await instrument(page);
  for (const style of STYLES)
    await eachRow(page, style, {}, async (r) => {
      if (!r.meeting) return;
      await expect.poll(async () => (await lastFrame(page))?.hits.length).toBe(1);
      const f = (await lastFrame(page))!;
      const b = await box(page);
      for (const [i, v] of [b.x, b.y, b.width, b.height].entries()) expect(Math.abs(f.hits[0][i] - v), `${r.name} rect ${i}`).toBeLessThanOrEqual(1);
    });
});

test("the click rect follows a width spring, once per frame at most", async ({ page }) => {
  await openPill(page, { motion: "no-preference" });
  await byName("Recording").play(page);
  await settle(page);
  await page.waitForTimeout(300);
  await instrument(page);
  await page.getByRole("button", { name: "Stop recording", exact: true }).click();
  await page.waitForTimeout(1000);
  const fs = await frames(page);
  expect(fs.length, "more than one pill_frame during the spring").toBeGreaterThan(1);
  for (let i = 1; i < fs.length; i++) expect(fs[i].t - fs[i - 1].t, "at most one pill_frame per animation frame").toBeGreaterThan(5);
  const b = await box(page);
  const last = fs.at(-1)!.hits[0];
  [b.x, b.y, b.width, b.height].forEach((v, i) => expect(Math.abs(last[i] - v)).toBeLessThanOrEqual(1));
});

test("the rects follow a new Position and a new style", async ({ page }) => {
  await openPill(page, { glass: true });
  await instrument(page);
  await byName("Recording").play(page);
  await settle(page);
  await expect.poll(async () => (await lastFrame(page))?.hits.length).toBe(1);
  const near = (r: number[], b: { x: number; y: number; width: number; height: number }) => [b.x, b.y, b.width, b.height].every((v, i) => Math.abs(r[i] - v) <= 1);
  await emit(page, "pill-look", { style: "capsule", place: "top-right" });
  await page.waitForTimeout(300);
  await expect.poll(async () => near((await lastFrame(page))!.hits[0], await box(page))).toBe(true);
  expect((await box(page)).y).toBeLessThan(30);
  await emit(page, "pill-look", { style: "wave", place: "top-right" });
  await page.waitForTimeout(300);
  await expect.poll(async () => near((await lastFrame(page))!.hits[0], await box(page))).toBe(true);
  const f = (await lastFrame(page))!;
  const b = await box(page);
  expect(b.height).toBeCloseTo(44, 0);
  expect(f.glass).toHaveLength(1);
  expect(f.glass[0].radius).toBe(14);
  expect(near([f.glass[0].x, f.glass[0].y, f.glass[0].w, f.glass[0].h], b)).toBe(true);
});

// ---- AC47 to AC49: VoiceOver

test("the status element says each state's words", async ({ page }) => {
  await openPill(page);
  await expect(page.locator('[role="status"]')).toHaveCount(1);
  expect(norm(await page.locator('[role="status"]').textContent())).toBe("");
  for (const style of STYLES)
    await eachRow(page, style, {}, async (r) => {
      const status = page.locator('[role="status"]');
      await expect(status, `${style} ${r.name}: one status element`).toHaveCount(1);
      expect(norm(await status.textContent()), `${style} ${r.name}`).toBe(r.words);
      const b = await status.boundingBox();
      expect(!b || (b.width <= 1.5 && b.height <= 1.5), "visually hidden").toBe(true);
      expect(await status.evaluate((e) => !e.closest(".hud"))).toBe(true);
    });
  await fresh(page, "capsule");
  await emit(page, "dictation", { state: "added" });
  await expect(page.locator('[role="status"]')).toHaveText("Added");
  await emit(page, "dictation", { state: "idle" });
  await expect(page.locator(".spot.on")).toHaveCount(0);
  expect(norm(await page.locator('[role="status"]').textContent()), "empty when no pill shows").toBe("");
});

test("the status text does not change with the clock", async ({ page }) => {
  await page.clock.install();
  await openPill(page);
  for (const name of ["Listening, tap", "Locked, last 30 s", "Recording", "Call ended", "Transcribe, Local first"]) {
    await fresh(page, "capsule");
    await byName(name).play(page);
    await settle(page);
    const before = norm(await page.locator('[role="status"]').textContent());
    expect(before, name).not.toBe("");
    await page.clock.runFor(3000);
    expect(norm(await page.locator('[role="status"]').textContent()), name).toBe(before);
  }
});

test("the shell is not a live region and its buttons are named", async ({ page }) => {
  await openPill(page);
  for (const style of STYLES)
    await eachRow(page, style, {}, async (r) => {
      expect(await page.locator(".spot [aria-live], .spot .hud[role], .spot[role='status'], .hud [role='status']").count(), `${r.name}: no live region in the shell`).toBe(0);
      for (const name of r.buttons) await expect(page.getByRole("button", { name, exact: true }), `${r.name}: ${name}`).toHaveCount(1);
    });
});
