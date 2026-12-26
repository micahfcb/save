/**
 * All stylesheets are on the page at the same time. So a class that one screen styles for itself, like `.side`, also moves whatever another screen calls by that name.
 * Here every class that a component uses, and that the sheet of another one styles without a word about where, must be a piece that both mean (SHARED).
 */
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { test } from "node:test";

const SRC = join(import.meta.dirname, "../src"), read = (f: string) => readFileSync(join(SRC, f), "utf8");
/** The components that a sheet is made for. The sheet of a boss sign belongs to the file beside it. */
const HOME: Record<string, string[]> = {
  "styles.css": ["Stage", "App", "Menus"], "menus.css": ["parts", "Menus", "Stage", "App"], "rooms.css": ["Rooms"], "team.css": ["Team"], "story.css": ["Story"], "hud.css": ["Hud"], "round.css": ["Hud"], "power.css": ["Power"],
};
/** Pieces that others use on purpose, by the sheet that they come from. A name goes in here only if both mean the same thing. Else the new one gets another name. */
const SHARED: Record<string, string[]> = {
  "menus.css": ["press", "plate", "coil", "corner", "star", "part"], "rooms.css": ["coin", "new-tag"], /* The two halves of the picture of a flag. */ "story.css": ["foot", "flag"],
};
/** Classes that come from a value. A bare word like `${door}` is how the map slid off the screen, so write what it can be. */
const VALUES: Record<string, string[]> = { className: [], name: [], "m.state": ["done", "open", "shut", "none"], how: [], id: [] };

/** The classes that a sheet styles wherever they are: `.side` and `.short .side`, but not `.map .side`. */
export function loose(css: string): Set<string> {
  const out = new Set<string>(), plain = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  for (const [, head] of plain.matchAll(/([^{};]+)\{/g)) {
    if (head.trim().startsWith("@")) continue; let depth = 0, one = ""; const all: string[] = [];
    for (const c of head) { if (c === "(") depth++; if (c === ")") depth--; if (c === "," && !depth) { all.push(one); one = ""; } else one += c; } all.push(one);
    for (const s of all) { const hit = /^\.([\w-]+)$/.exec(s.trim().replace(/^(\.(upright|short|turned|keys|stage)\s+)+/, "").replace(/::?[a-z-]+(\([^)]*\))?/g, "")); if (hit) out.add(hit[1]); }
  }
  return out;
}
/** The classes of a component, also those within a condition. */
export function used(tsx: string, unknown: (value: string) => void = () => {}): Set<string> {
  const words: string[] = [], quoted = (s: string) => [...s.matchAll(/"([^"]*)"/g)].map((m) => m[1]);
  for (const [, plain, mixed, code] of tsx.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{([^{}]*)\})/g)) {
    if (plain !== undefined) words.push(plain); else if (code !== undefined) words.push(...quoted(code));
    else words.push(mixed.replace(/([\w-]*)\$\{([^}]*)\}/g, (_, before: string, value: string) => { if (before) return " "; if (quoted(value).length) return ` ${quoted(value).join(" ")} `; if (!VALUES[value]) unknown(value); return ` ${(VALUES[value] ?? []).join(" ")} `; }));
  }
  return new Set(words.join(" ").split(/\s+/).filter(Boolean));
}

test("no component uses a class that the stylesheet of another one styles everywhere", () => {
  const sheets = globSync("**/*.css", { cwd: SRC }).map((f) => ({ name: basename(f), classes: loose(read(f)) })), wrong: string[] = [];
  for (const f of globSync("**/*.tsx", { cwd: SRC })) {
    const me = basename(f, ".tsx"), mine = used(read(f), (value) => wrong.push(`${f}: which classes can \${${value}} be? Write a word before it, or its values into VALUES`));
    for (const { name, classes } of sheets) { if ((HOME[name] ?? [basename(name, ".css")]).includes(me)) continue; for (const c of mine) if (classes.has(c) && !SHARED[name]?.includes(c)) wrong.push(`${f} uses "${c}", and ${name} styles .${c} everywhere`); }
  }
  assert.deepEqual(wrong, []);
});
test("two stylesheets never style the same class everywhere", () => {
  const by = new Map<string, string[]>(); for (const f of globSync("**/*.css", { cwd: SRC })) for (const c of loose(read(f))) by.set(c, [...(by.get(c) ?? []), basename(f)]);
  assert.deepEqual([...by].filter(([, f]) => f.length > 1), []);
});
test("the check sees what went wrong before", () => {
  assert.ok(loose(".side { top: 1px; } .map .low { top: 0; }").has("side")); assert.ok(!loose(".map .low { top: 0; }").has("low")); assert.ok(loose(".upright .side::before, .a:is(.b, .c) { top: 0; }").has("side"));
  const asked: string[] = []; assert.ok(used("<i className={`lot ${on ? \"side\" : \"\"}`} />").has("side")); used("<i className={`lot ${door}`} />", (v) => asked.push(v)); assert.deepEqual(asked, ["door"]);
});
