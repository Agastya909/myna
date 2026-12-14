// `pnpm factory:retros` (issue #569): each pattern of every `docs/factory/<id>-<slug>/retro.md` in the checkout it
// runs from, with the jobs that show it, most jobs first. Under a pattern, each filed fix of it with the jobs that
// showed it before the fix merged and after; the merge time is the fix's ledger `computed`. Reads only the retros'
// frontmatter and the fixes' ledgers, writes nothing and makes no network call. Shows tags, numbers, dates and pack
// folder names only, never other text of a retro. Node's built-in modules only. Format: .claude/skills/factory/formats/retro.md.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { NAME, field, frontmatter } from "./factory-state.mjs";

const USAGE = "retros: usage: pnpm factory:retros";
const PACK = /^(\d+)-(.+)$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;

// One fixed line, never the error's message or stack, which can hold a line of input.
process.on("uncaughtException", () => {
  console.error("retros: failed");
  process.exit(1);
});
// `| head` closes stdout early: stop quietly.
process.stdout.on("error", () => process.exit(0));

function need(ok) {
  if (!ok) throw new Error("bad value");
}

// An ISO time of a frontmatter key, as milliseconds; throws when it is not one.
function time(fm, key) {
  const v = field(fm, key) ?? "";
  need(ISO.test(v));
  const t = Date.parse(v);
  need(!Number.isNaN(t));
  return t;
}

// A frontmatter value that is one line of JSON. Read without `field`, which cuts a value at ` #`; `field` is the
// fallback for a line that ends in a comment.
function json(fm, key) {
  const line = fm.lines.slice(1, fm.close).find((l) => l.startsWith(`${key}:`));
  if (line === undefined) return undefined;
  try {
    return JSON.parse(line.slice(key.length + 1));
  } catch {
    return JSON.parse(field(fm, key));
  }
}

// The tags and filed proposals of one retro, or a throw when it can't be read.
function readRetro(path) {
  const fm = frontmatter(readFileSync(path, "utf8"));
  need(fm);
  const started = time(fm, "started");
  const patterns = json(fm, "patterns");
  need(Array.isArray(patterns) && patterns.every((p) => typeof p === "string"));
  let proposals = [];
  try {
    const p = json(fm, "proposals");
    if (Array.isArray(p)) proposals = p;
  } catch {}
  const filed = proposals
    .filter((p) => typeof p === "object" && p !== null && typeof p.pattern === "string" && NAME.test(p.pattern))
    .filter((p) => Number.isInteger(p.filed) && p.filed > 0)
    .map((p) => ({ pattern: p.pattern, issue: p.filed }));
  return { started, tags: new Set(patterns.filter((p) => NAME.test(p))), filed };
}

// The merge time of fix `issue`: its ledger's `computed`, or null.
function mergeTime(base, folders, issue) {
  for (const folder of folders) {
    const m = PACK.exec(folder);
    if (!m || Number(m[1]) !== issue) continue;
    try {
      const fm = frontmatter(readFileSync(join(base, folder, "ledger.md"), "utf8"));
      need(fm);
      return time(fm, "computed");
    } catch {}
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------------
// The run. Returns the exit code, so stdout drains before the process ends.

function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--") args.shift();
  if (args.length !== 0) {
    console.error(USAGE);
    return 1;
  }

  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
  const git = spawnSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", env, timeout: 30_000, stdio: ["ignore", "pipe", "ignore"] });
  const root = git.status === 0 && typeof git.stdout === "string" ? git.stdout.trim() : "";
  if (!root) {
    console.error("retros: not in a git repository");
    return 1;
  }

  const base = join(root, "docs/factory");
  let folders = [];
  try {
    folders = readdirSync(base);
  } catch {}
  const packs = folders
    .map((folder) => ({ folder, m: PACK.exec(folder) }))
    .filter(({ folder, m }) => m && existsSync(join(base, folder, "retro.md")))
    .sort((a, b) => Number(a.m[1]) - Number(b.m[1]) || (a.folder < b.folder ? -1 : 1));

  const retros = [];
  for (const { folder, m } of packs) {
    try {
      retros.push({ id: Number(m[1]), ...readRetro(join(base, folder, "retro.md")) });
    } catch {
      console.error(`retros: left out docs/factory/${folder}/retro.md: can't read its frontmatter`);
    }
  }
  if (retros.length === 0) {
    console.log("no retro");
    return 0;
  }

  const n = retros.length;
  const rows = [...new Set(retros.flatMap((r) => [...r.tags]))]
    .map((tag) => ({ tag, ids: retros.filter((r) => r.tags.has(tag)).map((r) => r.id) }))
    .sort((a, b) => b.ids.length - a.ids.length || (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));

  const width = Math.max(...rows.map((r) => r.tag.length), "pattern".length);
  const out = [`${"pattern".padEnd(width)}  jobs`];
  for (const { tag, ids } of rows) {
    out.push(`${tag.padEnd(width)}  ${ids.length} of ${n} jobs: ${ids.join(", ")}`);
    const issues = [...new Set(retros.flatMap((r) => r.filed.filter((f) => f.pattern === tag).map((f) => f.issue)))].sort((a, b) => a - b);
    for (const issue of issues) {
      const merged = mergeTime(base, folders, issue);
      if (merged === null) {
        out.push(`  #${issue} merge time unknown`);
        continue;
      }
      const count = (rs) => `${rs.filter((r) => r.tags.has(tag)).length} of ${rs.length} jobs`;
      const before = retros.filter((r) => r.started < merged);
      const after = retros.filter((r) => r.started >= merged);
      out.push(`  #${issue} merged ${new Date(merged).toISOString().slice(0, 10)}: before ${count(before)}, after ${count(after)}`);
    }
  }
  console.log(out.join("\n"));
  return 0;
}

process.exitCode = main();
