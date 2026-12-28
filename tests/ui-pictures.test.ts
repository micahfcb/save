/**
 * A picture that a sign shows and nobody has loaded pops in while somebody plays, or leaves a hole. So whatever the art of a boss uses must be in his own list `pictures`,
 * among his faces, or among the pieces that every level has. The film of his power needs `power` and `powerFilm`.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { BOSS_SIGNS } from "../src/ui/bosses/index.ts";

const SRC = join(import.meta.dirname, "../src/ui"), PUBLIC = join(import.meta.dirname, "../public/pictures"), read = (f: string) => readFileSync(join(SRC, f), "utf8"), words = (text: string) => [...text.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
/** The lists in pic.tsx. This file has JSX beside it, so node cannot load it. */
const pic = read("pic.tsx"), listOf = (name: string) => { const text = new RegExp(`const ${name} = (?:new Set\\()?\\[([\\s\\S]*?)\\]\\)?;`).exec(pic)?.[1]; assert.ok(text, `no list ${name} in pic.tsx`); return words(text); }, always = new Set([...listOf("MENU"), ...listOf("PLAY"), ...listOf("LATE")]);
const shown = (jsx: string) => [...jsx.matchAll(/<Pic\b[^>]*?\bname=(?:"([^"]+)"|\{([^}]*)\})/g)].flatMap((m) => (m[1] ? [m[1]] : words(m[2])));

for (const [boss, signs] of Object.entries(BOSS_SIGNS)) {
  if (!existsSync(join(SRC, `bosses/art/${boss}.tsx`))) continue;
  test(`${boss}: every picture of his signs is loaded with the level`, () => {
    const art = read(`bosses/art/${boss}.tsx`), cut = art.search(/^ {2}power:/m), faces = ["1", "2", "3", "dizzy"].map((m) => `${boss}-${m}`), mine = new Set([...signs!.pictures, ...faces, ...always]);
    assert.deepEqual([...new Set(shown(cut < 0 ? art : art.slice(0, cut)))].filter((n) => !mine.has(n)), []);
    if (cut >= 0) assert.deepEqual([...new Set(shown(art.slice(cut)))].filter((n) => !always.has(n) && n !== signs!.power && !signs!.powerFilm?.includes(n)), []);
    for (const n of signs!.pictures) assert.ok(["ui", "cast"].some((f) => existsSync(join(PUBLIC, f, `${n}.webp`))), `no file for ${n}`);
  });
}
