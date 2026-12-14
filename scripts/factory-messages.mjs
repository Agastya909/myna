// `pnpm factory:messages <id> [--check <file>]` (issue #569): prints the messages the owner typed in a factory job's
// foreman sessions, for the retro agent. It finds them through the job log's `prompt` lines with `owner: true` (hashes
// only, ADR 0006) in the Claude Code transcripts under `$CLAUDE_CONFIG_DIR/projects`, else `~/.claude/projects`.
// With `--check <file>` it prints no message: it exits 1 when the file holds a run of QUOTE_WORDS words of one of
// them, naming only the file's line numbers. Writes no file and keeps nothing. Node's built-in modules only.
import { readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { hash16, hash8, mainCheckout, stateRoot } from "./factory-state.mjs";

const USAGE = "messages: usage: pnpm factory:messages <id> [--check <file>]";
// The length of a run of words, copied from an owner message, that counts as a quote (spec A10).
const QUOTE_WORDS = 8;

// One fixed line, never the error's message or stack, which can hold a line of input.
process.on("uncaughtException", () => {
  console.error("messages: failed");
  process.exit(1);
});
// `| head` closes stdout early: stop quietly.
process.stdout.on("error", () => process.exit(0));

const parse = (line) => {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
};

const jsonLines = (text) => text.split("\n").map(parse).filter((x) => typeof x === "object" && x !== null);

// ---------------------------------------------------------------------------------------------------------------------
// The job log: the hashes of the owner's prompts and of their sessions.

function ownerPrompts(id) {
  const main = mainCheckout(process.cwd());
  if (!main) return null;
  let text;
  try {
    text = readFileSync(join(stateRoot(main), String(id), "log.jsonl"), "utf8");
  } catch {
    return null;
  }
  const prompts = new Set();
  const sessions = new Set();
  for (const l of jsonLines(text)) {
    if (l.event !== "prompt" || l.owner !== true || typeof l.prompt !== "string" || typeof l.session !== "string") continue;
    prompts.add(l.prompt);
    sessions.add(l.session);
  }
  return prompts.size ? { prompts, sessions } : null;
}

// ---------------------------------------------------------------------------------------------------------------------
// The transcripts.

const transcriptsRoot = () => (process.env.CLAUDE_CONFIG_DIR ? join(process.env.CLAUDE_CONFIG_DIR, "projects") : join(homedir(), ".claude", "projects"));

const list = (dir) => {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
};

// The text the owner typed on a transcript line, or null when the line is not a typed message.
function typedText(l) {
  if (l.type !== "user" || l.isMeta === true || l.isCompactSummary === true) return null;
  const c = l.message?.content;
  if (typeof c === "string") return c;
  if (!Array.isArray(c) || c.some((i) => i?.type === "tool_result")) return null;
  const texts = c.filter((i) => i?.type === "text" && typeof i.text === "string").map((i) => i.text);
  return texts.length ? texts.join("\n") : null;
}

// The owner's messages of the job, in time order, and the status: read, some or none.
function ownerMessages(id) {
  const job = ownerPrompts(id);
  if (!job) return { status: "none", messages: [] };

  const root = transcriptsRoot();
  const found = new Set();
  let unreadable = false;
  const seen = new Set();
  const messages = [];
  for (const folder of list(root)) {
    for (const name of list(join(root, folder))) {
      if (!name.endsWith(".jsonl")) continue;
      const session = hash8(name.slice(0, -".jsonl".length));
      if (!job.sessions.has(session)) continue;
      found.add(session);
      let text;
      try {
        text = readFileSync(join(root, folder, name), "utf8");
      } catch {
        unreadable = true;
        continue;
      }
      for (const l of jsonLines(text)) {
        if (typeof l.promptId !== "string" || !job.prompts.has(hash16(l.promptId))) continue;
        const t = typedText(l);
        if (t === null) continue;
        // A forked or resumed session copies earlier lines: one message once.
        if (typeof l.uuid === "string") {
          if (seen.has(l.uuid)) continue;
          seen.add(l.uuid);
        }
        messages.push({ time: typeof l.timestamp === "string" ? l.timestamp : "", text: t });
      }
    }
  }
  const when = (m) => {
    const t = Date.parse(m.time);
    return Number.isNaN(t) ? Infinity : t;
  };
  messages.sort((a, b) => when(a) - when(b));
  const status = found.size === 0 ? "none" : unreadable || found.size < job.sessions.size ? "some" : "read";
  return { status, messages };
}

// ---------------------------------------------------------------------------------------------------------------------
// The quote check.

const words = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean);

// The line numbers of `text` that hold a run of QUOTE_WORDS words of a message, the runs read across line breaks.
function quotedLines(text, messages) {
  const runs = new Set();
  for (const m of messages) {
    const w = words(m.text);
    for (let i = 0; i + QUOTE_WORDS <= w.length; i++) runs.add(w.slice(i, i + QUOTE_WORDS).join(" "));
  }
  const file = text.split("\n").flatMap((line, i) => words(line).map((word) => ({ word, line: i + 1 })));
  const hit = new Set();
  for (let i = 0; i + QUOTE_WORDS <= file.length; i++) {
    const run = file.slice(i, i + QUOTE_WORDS);
    if (runs.has(run.map((x) => x.word).join(" "))) for (const x of run) hit.add(x.line);
  }
  return [...hit].sort((a, b) => a - b);
}

// ---------------------------------------------------------------------------------------------------------------------
// The run. Returns the exit code, so stdout drains before the process ends.

function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--") args.shift();
  const checkOk = args.length === 3 && args[1] === "--check" && args[2] !== "" && !args[2].startsWith("--");
  if (!/^\d+$/.test(args[0] ?? "") || (args.length !== 1 && !checkOk)) {
    console.error(USAGE);
    return 1;
  }
  const id = Number(args[0]);

  if (checkOk) {
    let text;
    try {
      // pnpm runs the script from the package root and keeps the folder the command was typed in in INIT_CWD.
      text = readFileSync(resolve(process.env.INIT_CWD || process.cwd(), args[2]), "utf8");
    } catch {
      console.error("messages: can't read the file to check");
      return 1;
    }
    const { messages } = ownerMessages(id);
    if (messages.length === 0) {
      console.log("nothing to check");
      return 0;
    }
    const lines = quotedLines(text, messages);
    if (lines.length) {
      console.log(`retro quotes the owner at line ${lines.join(", ")}`);
      return 1;
    }
    console.log("no quote");
    return 0;
  }

  const { status, messages } = ownerMessages(id);
  const out = [`owner messages: ${status}`];
  for (const m of messages) out.push("", `## ${m.time}`, "", m.text);
  console.log(out.join("\n"));
  return 0;
}

process.exitCode = main();
