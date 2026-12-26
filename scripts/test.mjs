// npm test [-- files ...] [--world w] [--fresh] [--jobs n] [--list] : the same tests, seeds and limits as `node --test tests/*.test.*`, sooner.
// 1. A file that checks every world is cut into one part for each world, so all cores have work until the end.
// 2. A part that has passed is not run again as long as everything it can see has the same content: trace.mjs writes down what that is. `--fresh` runs everything.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { availableParallelism, tmpdir } from "node:os";
import { basename, join } from "node:path";

process.removeAllListeners("warning"); process.on("warning", () => {});
const here = import.meta.dirname, root = process.cwd(), PASSED = join(tmpdir(), "save-tests"), args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; }, has = (n) => { const i = args.indexOf(`--${n}`); if (i < 0) return false; args.splice(i, 1); return true; };
const only = flag("world")?.split(","), jobs = Number(flag("jobs") ?? process.env.TEST_JOBS ?? Math.ceil(availableParallelism() * 0.6)), fresh = has("fresh"), list = has("list");
if (!existsSync("tests") || !existsSync("src/contract.ts")) { console.error("Start it in the folder of the project: there is no tests/ here"); process.exit(2); }
/** Where many copies of the project are tested at the same time on one computer, a module can hand out the turns: `slot({ quick, after })` waits for one and returns the function that gives it back. */
const { slot } = process.env.TEST_SLOTS ? await import(process.env.TEST_SLOTS) : { slot: async () => () => {} };
const sha = (x) => createHash("sha256").update(x).digest("hex").slice(0, 32), started = Date.now(), ALL_WORLDS = [...readFileSync("src/worlds/all.ts", "utf8").matchAll(/^  (\w+),$/gm)].map((m) => m[1]);
const names = args.length ? args : readdirSync("tests").filter((f) => /\.test\.[jt]s$/.test(f)).sort().map((f) => `tests/${f}`);

// What a file is worth for a test: the code without its types and empty lines, or the bytes of anything else.
const memo = new Map(), once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
const raw = (f) => once(`raw ${f}`, () => (existsSync(f) && statSync(f).isFile() ? sha(readFileSync(f)) : "none"));
const code = (f) => once(`code ${f}`, () => {
  if (!existsSync(f)) return "none";
  const text = readFileSync(f, "utf8"); if (!/\.ts$/.test(f)) return sha(text);
  try { const js = stripTypeScriptTypes(text); return sha(js.replace(/\/\*[^]*?\*\/|\/\/.*$/gm, "").includes("`") ? js : js.replace(/[ \t]+$/gm, "").replace(/\n{2,}/g, "\n")); } catch { return sha(text); }
});
const dir = (d) => once(`dir ${d}`, () => (existsSync(d) ? sha(readdirSync(d, { recursive: true, encoding: "utf8" }).filter((f) => !f.includes("node_modules")).sort().join("\n")) : "none"));
const idsIn = (f) => once(`ids ${f}`, () => (existsSync(f) ? [...readFileSync(f, "utf8").matchAll(/^  (\w+),$/gm)].map((m) => m[1]) : []));
/** A register without its entries. */
const shape = (f) => once(`shape ${f}`, () => (existsSync(f) ? sha(readFileSync(f, "utf8").replace(/^import \{ \w+ \} from .*\n/gm, "").replace(/^  \w+,\n/gm, "")) : "none"));
const now = (key) => { const i = key.indexOf(":"), kind = key.slice(0, i), what = key.slice(i + 1); switch (kind) {
  case "code": return code(what); case "raw": return raw(what); case "dir": return dir(what); case "shape": return shape(what);
  case "keys": return idsIn(what).join(); case "there": return String(existsSync(what)); case "has": { const [f, id] = what.split("#"); return String(idsIn(f).includes(id)); } } };

/** All that a finished part has seen, with its content now. Null: this pass cannot be kept, because it saw something outside of the project, or a file changed meanwhile. */
function seen(trace, test) {
  if (trace.outside) return null;
  const deps = new Set(["raw:package-lock.json"]), done = new Set(), todo = [test];
  while (todo.length) {
    const f = todo.pop(); if (done.has(f)) continue; done.add(f);
    if (f.startsWith("node_modules/") || f.startsWith("../")) continue; // the lock file stands for them
    const reg = trace.registers[f];
    if (!reg) { deps.add(`code:${f}`); todo.push(...(trace.edges[f] ?? [])); continue; }
    deps.add(`shape:${f}`); if (reg.keys) deps.add(`keys:${f}`);
    for (const [id, was] of Object.entries(reg.ids)) { deps.add(`has:${f}#${id}`); if (was) todo.push(join(f, "..", `${id}.ts`)); }
    todo.push(...(trace.edges[f] ?? []).filter((x) => !idsIn(f).includes(basename(x, ".ts"))));
  }
  for (const f of trace.reads) deps.add(`raw:${f}`); for (const d of trace.lists) deps.add(`dir:${d}`); for (const f of Object.keys(trace.exists)) deps.add(`there:${f}`);
  // Somebody works in this folder while the tests run: then nobody knows which content the test has seen.
  for (const k of deps) { const f = k.slice(k.indexOf(":") + 1).split("#")[0]; if (existsSync(f) && statSync(f).ctimeMs >= started) return null; }
  return Object.fromEntries([...deps].sort().map((k) => [k, now(k)]));
}

/** Passes that were kept by other rules do not count. */
const VERSION = `2-${sha(readFileSync(join(here, "trace.mjs"))).slice(0, 8)}`, parts = [];
for (const f of names) {
  const each = /for \(const world of READY\b/.test(readFileSync(f, "utf8")), id = (w) => `${basename(f).replace(/\.test\.[jt]s$/, "")}${w ? `@${w}` : ""}`;
  if (each) for (const w of ALL_WORLDS) if (!only || only.includes(w)) parts.push({ id: id(w), f, env: { WORLD: w }, pick: [`--test-name-pattern=/^${w}: /`] });
  if (!each || !only) parts.push({ id: id(""), f, env: {}, pick: each ? [`--test-skip-pattern=/^(${ALL_WORLDS.join("|")}): /`] : [] });
}
const folder = (p) => join(PASSED, `${p.id}-${VERSION}-${process.versions.node}`);
const records = (p) => { try { return readdirSync(folder(p)).map((n) => join(folder(p), n)).map((n) => ({ n, at: statSync(n).mtimeMs })).sort((a, b) => b.at - a.at); } catch { return []; } };
for (const p of parts) for (const r of records(p)) {
  let x; try { x = JSON.parse(readFileSync(r.n, "utf8")); } catch { continue; }
  p.ms ??= x.ms;
  if (!fresh && Object.entries(x.deps).every(([k, v]) => now(k) === v)) { p.before = x; break; }
}
const todo = parts.filter((p) => !p.before).sort((a, b) => (b.ms ?? statSync(b.f).size) - (a.ms ?? statSync(a.f).size));
if (list) { for (const p of parts) console.log(`${p.before ? "passed before" : "to run       "} ${p.id}`); process.exit(0); }

const env = { ...process.env, NODE_NO_WARNINGS: "1" }; for (const k of ["WORLD", "SHOW", "NODE_OPTIONS", "NODE_TEST_CONTEXT", "TEST_SLOTS", "TEST_JOBS"]) delete env[k];
const one = (p) => new Promise((done) => {
  const out = join(tmpdir(), `save-trace-${process.pid}-${p.id}.json`), t = Date.now(); let text = "";
  const c = spawn(process.execPath, ["--import", join(here, "trace.mjs"), "--test-reporter=tap", ...p.pick, p.f], { cwd: root, env: { ...env, ...p.env, TRACE_OUT: out } });
  for (const s of [c.stdout, c.stderr]) s.on("data", (d) => (text += d));
  c.on("close", (code) => {
    const n = (w) => Number(new RegExp(`^# ${w} (\\d+)`, "m").exec(text)?.[1] ?? -1), r = { pass: n("pass"), fail: n("fail") + Math.max(0, n("cancelled")), skipped: n("skipped") + n("todo"), ms: Date.now() - t };
    r.ok = code === 0 && r.fail === 0 && r.pass >= 0; r.text = text;
    if (r.ok && p.env.WORLD && !r.pass) { r.ok = false; r.text = "error: no test has the name of this world, so the cut is wrong"; }
    if (r.ok) try {
      const deps = seen(JSON.parse(readFileSync(out, "utf8")), p.f);
      if (deps) { mkdirSync(folder(p), { recursive: true }); const to = join(folder(p), sha(JSON.stringify(deps))); writeFileSync(`${to}.${process.pid}`, JSON.stringify({ deps, pass: r.pass, skipped: r.skipped, ms: r.ms })); renameSync(`${to}.${process.pid}`, to); for (const old of records(p).slice(30)) rmSync(old.n, { force: true }); }
    } catch (e) { r.note = String(e); }
    rmSync(out, { force: true }); done(r);
  });
});
let bad = 0; const results = [], many = todo.length;
await Promise.all(Array.from({ length: Math.min(jobs, todo.length, availableParallelism()) }, async () => {
  for (let p; (p = todo.shift()); ) {
    const free = await slot({ quick: p.ms < 4000, after: Math.min(120, many * 2) }), r = await one(p); free(); results.push(r);
    if (r.note) console.log(`NOTE ${p.id}: not kept, ${r.note}`);
    if (!r.ok) { bad++; const names = [...r.text.matchAll(/^\s*not ok \d+ - (.*)$/gm)].map((m) => m[1]).slice(0, 5), why = [...r.text.matchAll(/^\s+error: (.*(?:\n\s{4,}.*){0,3})/gm)].map((m) => m[1].trim().slice(0, 300)).slice(0, 3); console.log(`FAIL ${p.id}: ${names.join(" | ") || r.text.slice(-600)}\n     ${why.join("\n     ")}\n     again: ${p.env.WORLD ? `WORLD=${p.env.WORLD} ` : ""}node --test ${p.f}`); }
  }
}));
const old = parts.filter((p) => p.before).map((p) => p.before), sum = (l, k) => l.reduce((s, x) => s + Math.max(0, x[k]), 0), ran = sum(results, "pass") + sum(results, "fail"), kept = sum(old, "pass");
console.log(`TESTS ${bad ? "FAILED" : "ok"}: ${sum(results, "pass") + kept} pass, ${sum(results, "fail")} fail, ${sum(results, "skipped") + sum(old, "skipped")} skipped. ${ran} run now in ${results.length} parts, ${kept} passed before with the same content (${old.length} parts, ${(sum(old, "ms") / 1000).toFixed(0)} s saved). ${((Date.now() - started) / 1000).toFixed(0)} s`);
process.exit(bad ? 1 : 0);
