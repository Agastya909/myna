// Run with `pnpm test:unit`. Tests scripts/factory-messages.mjs, `pnpm factory:messages <id> [--check <file>]`: the
// owner's messages of a job's foreman sessions, for the retro agent, and the check that a retro.md quotes none of them
// (factory job 569). Each test makes a temporary git repository with a space in its path, writes the job log
// `factory/state/<id>/log.jsonl` there as the hook writes it, and Claude Code transcripts under a temporary
// CLAUDE_CONFIG_DIR. HOME is a temporary folder too, so no run reads a real file under ~/.claude.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { REPO, append, baseEnv, cleanup, h16, h8, logPath, repo, snapshot, tempDir } from "./factory-log-fixtures.mjs";

test.after(cleanup);

const SCRIPT = join(REPO, "scripts/factory-messages.mjs");
const T0 = Date.parse("2026-12-10T09:00:00.000Z");
const at = (minutes) => new Date(T0 + minutes * 60_000).toISOString();

// ---------------------------------------------------------------------------------------------------------------------
// The checkout, the job log and the transcripts.

// A checkout, a Claude config folder with an empty projects folder, and a home folder.
function setup() {
  const root = repo();
  const cfg = tempDir("claude config-");
  mkdirSync(join(cfg, "projects"));
  const home = tempDir("home-");
  return { root, cfg, home, projects: join(cfg, "projects") };
}

// One line of the job log, as .claude/hooks/factory-log.mjs writes it.
function logLine(ctx, id, sessionId, event, rest = {}, minutes = 0) {
  const line = { v: 1, time: T0 + minutes * 60_000, event, session: h8(sessionId), stage: "spec", waiting: null, ...rest };
  append(logPath(ctx.root, id), JSON.stringify(line) + "\n");
}

// A `prompt` line of the job log for the prompt id `promptId`.
const prompt = (ctx, id, sessionId, promptId, owner, minutes) =>
  logLine(ctx, id, sessionId, "prompt", { owner, prompt: h16(promptId) }, minutes);

const transcriptPath = (ctx, folder, sessionId) => join(ctx.projects, folder, `${sessionId}.jsonl`);

// A transcript line of type `user`. `content` is a string or a list of items; `extra` adds keys (isMeta, …).
function user(sessionId, promptId, minutes, content, extra = {}) {
  return JSON.stringify({
    parentUuid: null,
    isSidechain: false,
    type: "user",
    timestamp: at(minutes),
    sessionId,
    uuid: `u-${promptId}-${minutes}`,
    promptId,
    message: { role: "user", content },
    ...extra,
  });
}

function assistant(sessionId, minutes, text) {
  return JSON.stringify({
    parentUuid: null,
    isSidechain: false,
    type: "assistant",
    timestamp: at(minutes),
    sessionId,
    uuid: `a-${minutes}`,
    message: { id: `m-${minutes}`, role: "assistant", model: "claude-opus-5-5", content: [{ type: "text", text }] },
  });
}

function transcript(ctx, folder, sessionId, lines) {
  const path = transcriptPath(ctx, folder, sessionId);
  mkdirSync(join(ctx.projects, folder), { recursive: true });
  writeFileSync(path, lines.join("\n") + "\n");
  return path;
}

// ---------------------------------------------------------------------------------------------------------------------
// The run and its output.

function run(ctx, args) {
  const env = Object.fromEntries(Object.entries(baseEnv()).filter(([k]) => !k.startsWith("GIT_") && k !== "INIT_CWD"));
  env.CLAUDE_CONFIG_DIR = ctx.cfg;
  env.HOME = ctx.home;
  env.TZ = "Asia/Kolkata";
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: ctx.root, env, encoding: "utf8", timeout: 30_000 });
  const stdout = r.stdout ?? "";
  const stderr = r.stderr ?? "";
  return { status: r.status, stdout, stderr, out: `${stdout}${stderr}` };
}

const nonEmpty = (text) => text.split("\n").filter((l) => l.trim() !== "");
const show = (r) => `exit ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;

// Every place the script may write: the transcripts root, the checkout (with its factory state folder) and home.
const everything = (ctx) => ({ cfg: snapshot(ctx.cfg), root: snapshot(ctx.root), home: snapshot(ctx.home) });

function notRoot() {
  assert.notEqual(process.getuid(), 0, "these tests can't run as root: chmod 000 doesn't refuse root");
}

// The positions in `text` of each of `parts`, in that order; fails when one is missing or out of order.
function inOrder(r, parts) {
  let from = 0;
  for (const p of parts) {
    const i = r.stdout.indexOf(p, from);
    assert.ok(i >= 0, `"${p}" is missing, or not after the part before it.\n${show(r)}`);
    from = i + p.length;
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// AC9

test("AC9: prints the job's owner messages and nothing else", () => {
  const ctx = setup();
  const S1 = "5f0c1d2e-0001-4000-8000-000000000001";
  const S2 = "5f0c1d2e-0002-4000-8000-000000000002";
  const [P1, P2, P3, P4] = ["p1-7c2a", "p2-91be", "p3-04df", "p4-3e88"];

  // Job 7: P1 and P3 are the owner's, P2 is not. Job 8 has P4, a prompt of the same session.
  logLine(ctx, 7, S1, "claim", {}, 0);
  prompt(ctx, 7, S1, P1, true, 10);
  prompt(ctx, 7, S1, P2, false, 20);
  prompt(ctx, 7, S1, P3, true, 30);
  prompt(ctx, 8, S1, P4, true, 40);

  // The session's transcript is in the second of two project folders; the other session's is in the first.
  transcript(ctx, "-Users-someone-other-project", S2, [
    user(S2, P1, 11, "OTHERSESSIONCANARY a line of another session with the prompt id of P1"),
  ]);
  transcript(ctx, "-Users-someone-myna-worktree", S1, [
    user(S1, P1, 5, "COMPACTCANARY This session is being continued from a previous conversation.", { isCompactSummary: true, isVisibleInTranscriptOnly: true }),
    user(S1, P1, 10, "Alpha owner message: make the pill glow."),
    assistant(S1, 10.5, "ASSISTANTCANARY I will look at the pill."),
    user(S1, P1, 11, [{ type: "tool_result", tool_use_id: "t1", content: "TOOLRESULTCANARY file contents" }]),
    user(S1, P1, 12, "METACANARY caveat text", { isMeta: true }),
    user(S1, P2, 20, "<task-notification>NOTOWNERCANARY a background task finished</task-notification>"),
    user(S1, P3, 30, [{ type: "text", text: "Bravo owner message, part one." }]),
    user(S1, P3, 31, "Charlie owner message, part two."),
    user(S1, P4, 40, "OTHERJOBCANARY a prompt of job eight."),
  ]);

  const r = run(ctx, ["7"]);
  assert.equal(r.status, 0, show(r));
  assert.equal(nonEmpty(r.stdout)[0]?.trim(), "owner messages: read", show(r));
  inOrder(r, [
    at(10),
    "Alpha owner message: make the pill glow.",
    at(30),
    "Bravo owner message, part one.",
    at(31),
    "Charlie owner message, part two.",
  ]);
  for (const canary of ["OTHERSESSIONCANARY", "COMPACTCANARY", "ASSISTANTCANARY", "TOOLRESULTCANARY", "METACANARY", "NOTOWNERCANARY", "OTHERJOBCANARY"]) {
    assert.ok(!r.out.includes(canary), `${canary} is in the output.\n${show(r)}`);
  }
});

// ---------------------------------------------------------------------------------------------------------------------
// AC10

test("AC10: missing and damaged inputs print what they can and write nothing", async (t) => {
  const S1 = "6a1b2c3d-0001-4000-8000-000000000001";
  const S3 = "6a1b2c3d-0003-4000-8000-000000000003";

  // Runs the script on job 7 and checks that nothing changed anywhere it could write.
  const runUnchanged = (ctx) => {
    const before = everything(ctx);
    const r = run(ctx, ["7"]);
    assert.deepEqual(everything(ctx), before, `a file changed.\n${show(r)}`);
    return r;
  };

  await t.test("no job log", () => {
    const ctx = setup();
    transcript(ctx, "-proj", S1, [user(S1, "p1", 10, "NOLOGCANARY a message")]);
    const r = runUnchanged(ctx);
    assert.equal(r.status, 0, show(r));
    assert.equal(nonEmpty(r.stdout)[0]?.trim(), "owner messages: none", show(r));
    assert.ok(!r.out.includes("NOLOGCANARY"), show(r));
  });

  await t.test("no transcript for any of the job's sessions", () => {
    const ctx = setup();
    prompt(ctx, 7, S1, "p1", true, 10);
    prompt(ctx, 7, S3, "p3", true, 20);
    const r = runUnchanged(ctx);
    assert.equal(r.status, 0, show(r));
    assert.equal(nonEmpty(r.stdout)[0]?.trim(), "owner messages: none", show(r));
  });

  await t.test("one session's transcript found and another's missing", () => {
    const ctx = setup();
    prompt(ctx, 7, S1, "p1", true, 10);
    prompt(ctx, 7, S3, "p3", true, 20);
    transcript(ctx, "-proj", S1, [user(S1, "p1", 10, "Delta owner message that was found.")]);
    const r = runUnchanged(ctx);
    assert.equal(r.status, 0, show(r));
    assert.equal(nonEmpty(r.stdout)[0]?.trim(), "owner messages: some", show(r));
    assert.ok(r.stdout.includes("Delta owner message that was found."), show(r));
  });

  await t.test("a transcript that can't be read", () => {
    notRoot();
    const ctx = setup();
    prompt(ctx, 7, S1, "p1", true, 10);
    prompt(ctx, 7, S3, "p3", true, 20);
    transcript(ctx, "-proj", S1, [user(S1, "p1", 10, "Echo owner message that can be read.")]);
    const locked = transcript(ctx, "-proj", S3, [user(S3, "p3", 20, "LOCKEDCANARY a message in a locked file")]);
    chmodSync(locked, 0o000);
    try {
      const r = runUnchanged(ctx);
      assert.equal(r.status, 0, show(r));
      assert.equal(nonEmpty(r.stdout)[0]?.trim(), "owner messages: some", show(r));
      assert.ok(r.stdout.includes("Echo owner message that can be read."), show(r));
      assert.ok(!r.out.includes("LOCKEDCANARY"), show(r));
    } finally {
      chmodSync(locked, 0o644);
    }
  });

  await t.test("damaged lines in the log and the transcript are skipped", () => {
    const ctx = setup();
    prompt(ctx, 7, S1, "p1", true, 10);
    append(logPath(ctx.root, 7), '{"v":1,"event":"prompt","session":"\n');
    append(logPath(ctx.root, 7), "not json at all\n");
    prompt(ctx, 7, S1, "p2", true, 20);
    transcript(ctx, "-proj", S1, [
      user(S1, "p1", 10, "Foxtrot owner message before the damage."),
      '{"type":"user","promptId":"p1","message":{"content":"DAMAGEDCANARY',
      user(S1, "p2", 20, "Golf owner message after the damage."),
    ]);
    const r = runUnchanged(ctx);
    assert.equal(r.status, 0, show(r));
    assert.equal(nonEmpty(r.stdout)[0]?.trim(), "owner messages: read", show(r));
    inOrder(r, ["Foxtrot owner message before the damage.", "Golf owner message after the damage."]);
    assert.ok(!r.out.includes("DAMAGEDCANARY"), show(r));
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// AC11

// The owner message the retro must not quote: 19 words once normalised, with a canary as its first word.
const QUOTED = "Quokkaflux numbers in the ledger look wrong to me, recheck every wait before you merge job forty-two today.";
// An owner message of fewer than 8 words, with a canary of its own.
const SHORT = "Zorbic: ship it now, please.";
const words = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean);

// The four lines before each case's quote, with no digit and no run of the owner's words.
const HEAD = ["# Retro", "", "The job took a day; this is a paraphrase.", ""];

test("AC11: the check refuses a quote in every form and never prints it", async (t) => {
  const ctx = setup();
  const S = "7b2c3d4e-0001-4000-8000-000000000001";
  prompt(ctx, 11, S, "pq", true, 10);
  prompt(ctx, 11, S, "ps", true, 20);
  transcript(ctx, "-proj", S, [user(S, "pq", 10, QUOTED), user(S, "ps", 20, SHORT)]);

  const msgWords = words(QUOTED);
  const file = (name, lines) => {
    const path = join(ctx.root, `${name}.md`);
    writeFileSync(path, lines.join("\n") + "\n");
    return path;
  };
  // Neither stdout nor stderr holds a canary, or any three words in a row of the quoted message.
  const saysNothing = (r) => {
    const out = r.out.toLowerCase();
    assert.ok(!out.includes("quokkaflux") && !out.includes("zorbic"), `a canary is in the output.\n${show(r)}`);
    const said = ` ${words(r.out).join(" ")} `;
    for (let i = 0; i + 3 <= msgWords.length; i++) {
      const run3 = msgWords.slice(i, i + 3).join(" ");
      assert.ok(!said.includes(` ${run3} `), `the output repeats "${run3}".\n${show(r)}`);
    }
  };
  const refuses = (path, lineNumbers) => {
    const r = run(ctx, ["11", "--check", path]);
    assert.equal(r.status, 1, show(r));
    // Only the line numbers: no other number, so no stack trace, path or message text.
    const numbers = [...new Set((r.out.match(/\d+/g) ?? []).map(Number))].sort((a, b) => a - b);
    assert.deepEqual(numbers, lineNumbers, `the output doesn't name exactly lines ${lineNumbers.join(", ")}.\n${show(r)}`);
    saysNothing(r);
  };
  const passes = (path, id = "11") => {
    const r = run(ctx, [id, "--check", path]);
    assert.equal(r.status, 0, show(r));
    saysNothing(r);
  };

  await t.test("copied as it is", () => refuses(file("as-is", [...HEAD, "Quokkaflux numbers in the ledger look wrong to me", ""]), [5]));
  await t.test("in another case", () => refuses(file("case", [...HEAD, "LOOK WRONG TO ME, RECHECK EVERY WAIT BEFORE", ""]), [5]));
  await t.test("with its punctuation and spacing changed", () =>
    refuses(file("punct", [...HEAD, "in   the ledger...look -- wrong(to) me;   recheck every", ""]), [5]));
  await t.test("split across two lines", () =>
    refuses(file("split", [...HEAD, "As noted, numbers in the ledger look", "wrong to me recheck every wait, so it did.", ""]), [5, 6]));
  await t.test("inside a > quote", () => refuses(file("quote", [...HEAD, "> recheck every wait before you merge job forty-two today", ""]), [5]));
  await t.test("inside a code block", () => refuses(file("code", [...HEAD, "```", "me recheck every wait before you merge job", "```", ""]), [6]));

  await t.test("a file with no run of 8 words", () =>
    passes(file("paraphrase", [...HEAD, "The owner found the ledger off and asked for a recheck before the merge.", "numbers in the ledger look wrong to", ""])));
  await t.test("a message of fewer than 8 words", () => passes(file("short", [...HEAD, "Zorbic: ship it now, please.", ""])));
  await t.test("no owner messages", () => passes(file("no-messages", [...HEAD, "Quokkaflux numbers in the ledger look wrong to me", ""]), "12"));

  await t.test("a file it can't read", () => {
    const r = run(ctx, ["11", "--check", join(ctx.root, "missing-retro.md")]);
    assert.equal(r.status, 1, show(r));
    assert.equal(nonEmpty(r.out).length, 1, `not one line.\n${show(r)}`);
    saysNothing(r);
  });
});
