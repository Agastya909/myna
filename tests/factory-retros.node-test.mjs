// Run with `pnpm test:unit`. Tests scripts/factory-retros.mjs, `pnpm factory:retros`: each pattern of every retro with
// the jobs that show it, and for each filed fix the counts before and after its merge (factory job 569). Also the
// argument checks of scripts/factory-messages.mjs. Each test makes a temporary git repository with a space in its path,
// writes `docs/factory/<id>-<slug>/retro.md` files in the format of .claude/skills/factory/formats/retro.md, and runs
// the script from it with the caller's GIT_* and INIT_CWD dropped and TZ set to a zone east of UTC.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { REPO, append, baseEnv, cleanup, h16, h8, logPath, snapshot, tempDir } from "./factory-log-fixtures.mjs";

test.after(cleanup);

const RETROS = join(REPO, "scripts/factory-retros.mjs");
const MESSAGES = join(REPO, "scripts/factory-messages.mjs");
const DROP = Symbol("drop");

// ---------------------------------------------------------------------------------------------------------------------
// The temporary checkouts and the retros in them.

function gitEnv() {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
  return { ...env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
}

function checkout() {
  const root = tempDir("factory retros-");
  execFileSync("git", ["-C", root, "init", "-q"], { env: gitEnv(), stdio: "ignore" });
  return root;
}

function notRoot() {
  assert.notEqual(process.getuid(), 0, "these tests can't run as root: chmod 000 doesn't refuse root");
}

// The text of a version 1 retro.md. `raw` sets a frontmatter line's text as given, or leaves it out with DROP.
function retroText(id, o = {}) {
  const lines = {
    v: "1",
    id: String(id),
    ended: "merged",
    started: JSON.stringify(o.started ?? "2026-12-01T10:00:00.000Z"),
    owner_messages: "read",
    patterns: JSON.stringify(o.patterns ?? []),
    proposals: JSON.stringify(o.proposals ?? []),
  };
  for (const [k, v] of Object.entries(o.raw ?? {})) {
    if (v === DROP) delete lines[k];
    else lines[k] = v;
  }
  const fm = Object.entries(lines).map(([k, v]) => `${k}: ${v}`);
  const body = [
    "$12.00, 3.0 h. 1 miss, 1 proposal.",
    "",
    "## Misses",
    "",
    "### M1: QUOKKABODY the spec review passed a guess",
    "",
    "- pattern: patch-loop",
    "",
    "## Proposals",
    "",
    "No proposals.",
    "",
    "## Went well",
    "",
    "Nothing to note.",
  ];
  return ["---", ...fm, "---", "", ...body, ""].join("\n");
}

function retro(root, folder, o = {}) {
  const dir = join(root, "docs/factory", folder);
  mkdirSync(dir, { recursive: true });
  const path = join(dir, "retro.md");
  writeFileSync(path, o.text ?? retroText(Number(folder.split("-")[0]), o));
  return path;
}

// A fix job's ledger.md with the frontmatter key `computed` (the rest of the ledger isn't read for the merge time).
function ledger(root, folder, computed) {
  const dir = join(root, "docs/factory", folder);
  mkdirSync(dir, { recursive: true });
  const fm = ["v: 1", `id: ${folder.split("-")[0]}`, `computed: ${JSON.stringify(computed)}`, `started: ${JSON.stringify("2026-12-07T09:00:00.000Z")}`];
  writeFileSync(join(dir, "ledger.md"), ["---", ...fm, "---", "", "# Ledger", ""].join("\n"));
}

// ---------------------------------------------------------------------------------------------------------------------
// The run and its output.

function run(script, cwd, args = [], extraEnv = {}) {
  const env = Object.fromEntries(Object.entries(baseEnv()).filter(([k]) => !k.startsWith("GIT_") && k !== "INIT_CWD"));
  env.TZ = "Asia/Kolkata";
  Object.assign(env, extraEnv);
  const r = spawnSync(process.execPath, [script, ...args], { cwd, env, encoding: "utf8", timeout: 30_000 });
  const stdout = r.stdout ?? "";
  const stderr = r.stderr ?? "";
  return { status: r.status, stdout, stderr, out: `${stdout}${stderr}`, lines: stdout.split("\n") };
}

const nonEmpty = (text) => text.split("\n").filter((l) => l.trim() !== "");
const show = (r) => `exit ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;

// The row of pattern `tag`: the one stdout line whose first word is the tag. Its index and its numbers.
function row(r, tag) {
  const found = r.lines.map((l, i) => ({ i, l })).filter(({ l }) => l.replace(/^[\s|]+/, "").split(/[\s|]+/)[0] === tag);
  assert.equal(found.length, 1, `no single row for ${tag}.\n${show(r)}`);
  return { i: found[0].i, numbers: (found[0].l.match(/\d+/g) ?? []).map(Number) };
}

// The stdout lines between the row of `tag` and the next row (the next line that starts with a pattern tag).
function under(r, tag, tags) {
  const start = row(r, tag).i;
  const nexts = tags.filter((t) => t !== tag).map((t) => row(r, t).i).filter((i) => i > start);
  const end = nexts.length ? Math.min(...nexts) : r.lines.length;
  return r.lines.slice(start + 1, end);
}

// ---------------------------------------------------------------------------------------------------------------------
// AC12

test("AC12: one row per pattern with its jobs", async (t) => {
  await t.test("the rows, their counts and their jobs", () => {
    const root = checkout();
    retro(root, "10-a", { patterns: ["patch-loop", "rubber-stamp"] });
    retro(root, "20-b", { patterns: ["patch-loop"] });
    retro(root, "30-c", { patterns: ["rubber-stamp", "size-late"] });

    const before = snapshot(root);
    const r = run(RETROS, root);
    assert.deepEqual(snapshot(root), before, `a file changed.\n${show(r)}`);
    assert.equal(r.status, 0, show(r));

    const patch = row(r, "patch-loop");
    const rubber = row(r, "rubber-stamp");
    const size = row(r, "size-late");
    assert.deepEqual(patch.numbers, [2, 3, 10, 20], `patch-loop: 2 of 3 jobs, 10 and 20.\n${show(r)}`);
    assert.deepEqual(rubber.numbers, [2, 3, 10, 30], `rubber-stamp: 2 of 3 jobs, 10 and 30.\n${show(r)}`);
    assert.deepEqual(size.numbers, [1, 3, 30], `size-late: 1 of 3 jobs, 30.\n${show(r)}`);
    assert.ok(patch.i < rubber.i && rubber.i < size.i, `rows not sorted by jobs, then tag.\n${show(r)}`);
  });

  // In the case above the tags' order is also their count order; here the tag with more jobs sorts later.
  await t.test("most jobs first, before the order of the tags", () => {
    const root = checkout();
    retro(root, "10-a", { patterns: ["size-late", "build-miss"] });
    retro(root, "20-b", { patterns: ["size-late"] });
    const r = run(RETROS, root);
    assert.equal(r.status, 0, show(r));
    assert.ok(row(r, "size-late").i < row(r, "build-miss").i, `size-late, with 2 jobs, is not first.\n${show(r)}`);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// AC13

test("AC13: a filed fix shows the counts before and after its merge", async (t) => {
  await t.test("before and after a fix, an unknown merge time, and retros that can't be read", () => {
    notRoot();
    const root = checkout();
    // Fix #40 merged 2026-12-08 (its ledger's computed). Before it: 10 and 20; after it: 30 and 35.
    retro(root, "10-a", { started: "2026-12-01T10:00:00.000Z", patterns: ["patch-loop"], proposals: [{ id: "P1", pattern: "patch-loop", filed: 40 }] });
    retro(root, "20-b", { started: "2026-12-05T10:00:00.000Z", patterns: ["patch-loop"] });
    retro(root, "30-c", { started: "2026-12-12T10:00:00.000Z", patterns: ["patch-loop", "quokkatag not a name!"] });
    retro(root, "35-d", { started: "2026-12-13T10:00:00.000Z", patterns: ["rubber-stamp"], proposals: [{ id: "P1", pattern: "rubber-stamp", filed: 41 }] });
    ledger(root, "40-fix", "2026-12-08T09:00:00.000Z");

    // Each of these would change the patch-loop counts if it were read.
    retro(root, "50-nofm", { text: "patterns: [\"patch-loop\"]\nstarted: \"2026-12-02T10:00:00.000Z\"\n\nQUOKKABODY no frontmatter\n" });
    retro(root, "51-nopat", { started: "2026-12-02T10:00:00.000Z", raw: { patterns: DROP } });
    retro(root, "52-notlist", { started: "2026-12-02T10:00:00.000Z", raw: { patterns: '"patch-loop"' } });
    retro(root, "53-baddate", { started: "the day before yesterday", patterns: ["patch-loop"] });
    const locked = retro(root, "54-locked", { started: "2026-12-02T10:00:00.000Z", patterns: ["patch-loop"] });
    chmodSync(locked, 0o000);

    try {
      const before = snapshot(root);
      const r = run(RETROS, root);
      assert.deepEqual(snapshot(root), before, `a file changed.\n${show(r)}`);
      assert.equal(r.status, 0, show(r));

      assert.deepEqual(row(r, "patch-loop").numbers, [3, 4, 10, 20, 30], `patch-loop: 3 of the 4 readable retros.\n${show(r)}`);
      const tags = ["patch-loop", "rubber-stamp"];
      const fix = under(r, "patch-loop", tags).join("\n");
      assert.ok(fix.includes("#40 merged 2026-12-08: before 2 of 2 jobs, after 1 of 2 jobs"), `no before and after line for #40.\n${show(r)}`);
      const unknown = under(r, "rubber-stamp", tags).join("\n");
      assert.ok(unknown.includes("#41 merge time unknown"), `no unknown merge time line for #41.\n${show(r)}`);

      for (const folder of ["50-nofm", "51-nopat", "52-notlist", "53-baddate", "54-locked"]) {
        const named = nonEmpty(r.out).filter((l) => l.includes(folder));
        assert.equal(named.length, 1, `${folder} is not named on one line.\n${show(r)}`);
      }
      assert.ok(!/quokka/i.test(r.out), `a canary from a retro is in the output.\n${show(r)}`);
    } finally {
      chmodSync(locked, 0o644);
    }
  });

  await t.test("no retro", () => {
    const root = checkout();
    mkdirSync(join(root, "docs/factory/1-x"), { recursive: true });
    writeFileSync(join(root, "docs/factory/1-x/spec.md"), "# Spec\n");
    const r = run(RETROS, root);
    assert.equal(r.status, 0, show(r));
    assert.equal(nonEmpty(r.out).length, 1, show(r));
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// AC14

test("AC14: wrong arguments print one line and exit 1", async (t) => {
  const root = checkout();
  retro(root, "10-a", { patterns: ["patch-loop"] });
  // A job log and a transcript for job 7, so a run that went on past its arguments would have something to read.
  const cfg = tempDir("claude config-");
  const home = tempDir("home-");
  const S = "8c3d4e5f-0001-4000-8000-000000000001";
  append(logPath(root, 7), JSON.stringify({ v: 1, time: 1, event: "prompt", session: h8(S), stage: "spec", waiting: null, owner: true, prompt: h16("p") }) + "\n");
  append(join(cfg, "projects/-proj", `${S}.jsonl`), JSON.stringify({ type: "user", timestamp: "2026-12-10T09:00:00.000Z", promptId: "p", message: { role: "user", content: "QUOKKAARG a message" } }) + "\n");
  const env = { CLAUDE_CONFIG_DIR: cfg, HOME: home };

  const cases = [
    [RETROS, ["x"]],
    [RETROS, ["10"]],
    [RETROS, ["--csv", "out.csv"]],
    [MESSAGES, []],
    [MESSAGES, ["abc"]],
    [MESSAGES, ["7x"]],
    [MESSAGES, ["-7"]],
    [MESSAGES, ["7", "--bogus"]],
    [MESSAGES, ["7", "--check"]],
    [MESSAGES, ["7", "8"]],
  ];
  for (const [script, args] of cases) {
    const name = `${script === RETROS ? "factory:retros" : "factory:messages"} ${args.join(" ")}`;
    await t.test(name, () => {
      const before = [snapshot(root), snapshot(cfg), snapshot(home)];
      const r = run(script, root, args, env);
      assert.deepEqual([snapshot(root), snapshot(cfg), snapshot(home)], before, `a file changed.\n${show(r)}`);
      assert.equal(r.status, 1, show(r));
      assert.equal(r.stdout, "", show(r));
      assert.equal(nonEmpty(r.stderr).length, 1, `not one line on stderr.\n${show(r)}`);
      assert.ok(!r.out.includes("QUOKKAARG"), show(r));
    });
  }
});
