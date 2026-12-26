// Loaded before a test by test.mjs (node --import). It writes down everything the test can see: the modules, the files it reads, and which entries of the registers `all.ts` it asks for.
// So a test about the ghost does not depend on the file of a boss that it never touches.
import child from "node:child_process";
import fs from "node:fs";
import { registerHooks, syncBuiltinESMExports } from "node:module";
import { relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import threads from "node:worker_threads";

const root = process.cwd() + sep, edges = {}, registers = {}, reads = new Set(), lists = new Set(), exists = {};
let outside = "", quiet = false;
/** Path from the project, or null for something outside of it. */
const relOf = (p) => { const r = relative(root, p instanceof URL || String(p).startsWith("file:") ? fileURLToPath(p) : String(p)); return r.startsWith("..") ? null : r; };
const REGISTER = /^(export const \w+: Partial<Record<\w+, [^=]+>> = )(\{[^}]*\});$/m;

globalThis.__register = (file, table) => {
  const seen = (registers[file] = { ids: {}, keys: null });
  const ask = (id) => { if (typeof id === "string") seen.ids[id] ??= Object.hasOwn(table, id); };
  return new Proxy(table, {
    get: (t, id) => { ask(id); return t[id]; },
    has: (t, id) => { ask(id); return id in t; },
    ownKeys: (t) => (seen.keys = Reflect.ownKeys(t)),
    set: () => { throw new Error("A test changes a register: it cannot be kept"); },
  });
};
registerHooks({
  resolve(specifier, context, next) {
    const r = next(specifier, context);
    if (r.url.startsWith("file:") && context.parentURL?.startsWith("file:")) (edges[fileURLToPath(context.parentURL)] ??= new Set()).add(fileURLToPath(r.url));
    return r;
  },
  load(url, context, next) {
    quiet = true;
    try {
      const r = next(url, context);
      if (url.startsWith("file:") && url.endsWith("/all.ts") && r.source) {
        const text = Buffer.from(r.source).toString(), file = relOf(url);
        if (REGISTER.test(text)) return { ...r, source: text.replace(REGISTER, (_, a, b) => `${a}globalThis.__register(${JSON.stringify(file)}, ${b});`) };
      }
      return r;
    } finally { quiet = false; }
  },
});
const realWrite = fs.writeFileSync;
const watch = (name, keep) => { const old = fs[name]; fs[name] = Object.assign(function (p, ...rest) { if (!quiet) { const r = typeof p === "number" ? null : relOf(p); if (r === null) outside ||= String(p); else keep(r, p); } return old.call(this, p, ...rest); }, old); };
for (const n of ["readFileSync", "readFile", "openSync", "open", "createReadStream"]) watch(n, (r) => reads.add(r));
for (const n of ["readdirSync", "readdir", "opendirSync"]) watch(n, (r) => lists.add(r));
const there = fs.existsSync; watch("existsSync", (r, p) => { exists[r] = there(p); });
for (const n of ["writeFileSync", "writeFile", "appendFileSync"]) { const old = fs[n]; fs[n] = function (...a) { outside ||= `writes ${a[0]}`; return old.apply(this, a); }; }
for (const n of ["readFile", "readdir"]) { const old = fs.promises[n]; fs.promises[n] = function (p, ...rest) { const r = relOf(p); if (r === null) outside ||= String(p); else (n === "readdir" ? lists : reads).add(r); return old.call(this, p, ...rest); }; }
watch("statSync", (r, p) => { reads.add(r); exists[r] = there(p); });
// What another process or thread sees is not written down.
for (const n of ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"]) { const old = child[n]; child[n] = function (...a) { outside ||= `starts ${a[0]}`; return old.apply(this, a); }; }
threads.Worker = class extends threads.Worker { constructor(...a) { outside ||= "starts a worker"; super(...a); } };
syncBuiltinESMExports();

process.on("exit", () => {
  quiet = true;
  const rel = (x) => relative(root, x);
  realWrite.call(fs, process.env.TRACE_OUT, JSON.stringify({ edges: Object.fromEntries(Object.entries(edges).map(([k, v]) => [rel(k), [...v].map(rel)])), registers, reads: [...reads], lists: [...lists], exists, outside }));
});
