// Run with `pnpm test:unit`. Edges of scripts/factory-messages.mjs and scripts/factory-retros.mjs that the frozen tests
// of factory job 569 don't cover: a transcript line copied into a forked session prints once, a proposal whose
// frontmatter JSON holds ` #` still counts its filed fix, and a `started` from the fallback command of
// formats/retro.md is read (review-1 F1).
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { REPO, append, baseEnv, cleanup, h16, h8, logPath, repo, tempDir } from "./factory-log-fixtures.mjs";

test.after(cleanup);

function run(script, cwd, args, extra = {}) {
  const env = Object.fromEntries(Object.entries(baseEnv()).filter(([k]) => !k.startsWith("GIT_") && k !== "INIT_CWD"));
  const r = spawnSync(process.execPath, [join(REPO, script), ...args], { cwd, env: { ...env, ...extra }, encoding: "utf8", timeout: 30_000 });
  return { status: r.status, stdout: r.stdout ?? "", show: `exit ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}` };
}

test("a line copied into a forked session's transcript prints once", () => {
  const root = repo();
  const cfg = tempDir("claude config-");
  const [S1, S2] = ["9d4e5f60-0001-4000-8000-000000000001", "9d4e5f60-0002-4000-8000-000000000002"];
  for (const s of [S1, S2]) {
    append(logPath(root, 7), JSON.stringify({ v: 1, time: 1, event: "prompt", session: h8(s), stage: "spec", waiting: null, owner: true, prompt: h16("p1") }) + "\n");
  }
  const line = JSON.stringify({ type: "user", uuid: "u-1", timestamp: "2026-12-10T09:00:00.000Z", promptId: "p1", message: { role: "user", content: "Hotel owner message." } });
  for (const s of [S1, S2]) {
    mkdirSync(join(cfg, "projects/-proj"), { recursive: true });
    writeFileSync(join(cfg, "projects/-proj", `${s}.jsonl`), line + "\n");
  }
  const r = run("scripts/factory-messages.mjs", root, ["7"], { CLAUDE_CONFIG_DIR: cfg, HOME: tempDir("home-") });
  assert.equal(r.status, 0, r.show);
  assert.equal(r.stdout.split("Hotel owner message.").length - 1, 1, r.show);
});

test("a proposal whose JSON holds ` #` still counts its filed fix", () => {
  const root = tempDir("factory retros-");
  execFileSync("git", ["-C", root, "init", "-q"], { stdio: "ignore" });
  const dir = join(root, "docs/factory/10-a");
  mkdirSync(dir, { recursive: true });
  const proposals = JSON.stringify([{ id: "P1", pattern: "patch-loop", filed: 40, note: "see #12" }]);
  const fm = ["v: 1", "id: 10", "ended: merged", 'started: "2026-12-01T10:00:00.000Z"', "owner_messages: read", 'patterns: ["patch-loop"]', `proposals: ${proposals}`];
  writeFileSync(join(dir, "retro.md"), ["---", ...fm, "---", ""].join("\n"));
  const r = run("scripts/factory-retros.mjs", root, []);
  assert.equal(r.status, 0, r.show);
  assert.ok(r.stdout.includes("#40 merge time unknown"), r.show);
});

test("a `started` from the fallback command of formats/retro.md is read, whatever the commit's offset", () => {
  const format = readFileSync(join(REPO, ".claude/skills/factory/formats/retro.md"), "utf8");
  const cmd = format.match(/`(TZ=UTC git log [^`]+)`/);
  assert.ok(cmd, "formats/retro.md names no `TZ=UTC git log …` command for the fallback date");
  const [, ...args] = cmd[1].split(/\s+/);
  const root = tempDir("factory retros-");
  const env = Object.fromEntries(Object.entries(baseEnv()).filter(([k]) => !k.startsWith("GIT_")));
  execFileSync("git", ["-C", root, "init", "-q"], { stdio: "ignore" });
  execFileSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "x"], {
    env: { ...env, GIT_AUTHOR_DATE: "2026-12-13T16:13:31+05:30" },
  });
  const started = execFileSync(args[0], ["-C", root, ...args.slice(1)], { env: { ...env, TZ: "UTC" }, encoding: "utf8" })
    .trim()
    .split("\n")
    .at(-1);
  const dir = join(root, "docs/factory/10-a");
  mkdirSync(dir, { recursive: true });
  const fm = ["v: 1", "id: 10", "ended: merged", `started: "${started}"`, "owner_messages: read", 'patterns: ["patch-loop"]', "proposals: []"];
  writeFileSync(join(dir, "retro.md"), ["---", ...fm, "---", ""].join("\n"));
  const r = run("scripts/factory-retros.mjs", root, []);
  assert.equal(r.status, 0, r.show);
  assert.ok(!r.stdout.includes("10-a"), r.show);
  assert.ok(/patch-loop\D*1\D+1\D+10\b/.test(r.stdout), r.show);
});
