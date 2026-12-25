import { test } from "node:test";
import assert from "node:assert/strict";

/** A storage with little room, as in a browser that is shared with other games. */
const kept = new Map<string, string>(); let room = Infinity;
const used = (but: string) => [...kept].reduce((n, [k, v]) => n + (k === but ? 0 : v.length), 0);
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
  getItem: (k: string) => kept.get(k) ?? null, removeItem: (k: string) => { kept.delete(k); },
  setItem: (k: string, v: string) => { if (used(k) + v.length > room) throw new Error("full"); kept.set(k, v); },
} });
const { erased, fresh, isFinale, keyOf, loadProgress, repaired } = await import("../src/game/progress.ts");
const { erasePhoto, loadPhoto, saveFirst, savePhoto } = await import("../src/game/photo.ts");
const { LEVELS } = await import("../src/worlds/index.ts");

const won = (n: number) => ({ ...fresh(), levels: Object.fromEntries(LEVELS.slice(0, n).map((l) => [keyOf(l), [true, false, false] as [boolean, boolean, boolean]])) });
const FILE = `data:image/jpeg;base64,${"A".repeat(5000)}`;

test("the ending comes when every artwork is won and none is covered, in any order, and only once", () => {
  assert.equal(isFinale(won(LEVELS.length - 1), LEVELS, 0), false); assert.equal(isFinale(won(LEVELS.length), LEVELS, 0), true);
  assert.equal(isFinale(won(LEVELS.length), LEVELS, 1), false, "an artwork is still under its cloth");
  assert.equal(isFinale({ ...won(LEVELS.length), ended: true }, LEVELS, 0), false);
  assert.equal(repaired({ ended: true }).ended, true); assert.equal("ended" in repaired({ ended: 1 }), false); assert.equal("ended" in erased({ ...won(2), ended: true }), false);
});
test("the photo is kept beside the progress, and a broken one is no photo", () => {
  assert.equal(loadPhoto(), null); assert.equal(savePhoto(FILE), true); assert.equal(loadPhoto(), FILE); assert.equal(kept.size, 1);
  erasePhoto(); assert.equal(loadPhoto(), null); assert.equal(kept.size, 0);
  savePhoto("nonsense"); assert.equal(loadPhoto(), null); erasePhoto();
});
test("without room for the photo the progress stays whole, and the photo is there until the page is closed", () => {
  room = 3000; const p = { ...won(LEVELS.length), ended: true as const };
  assert.equal(saveFirst(p), true); assert.equal(savePhoto(FILE), false);
  assert.deepEqual(loadProgress(), p); assert.equal(loadPhoto(), FILE); assert.equal(kept.size, 1);
  erasePhoto(); room = Infinity;
});
test("when the progress has no room any more, the photo goes", () => {
  kept.clear(); room = FILE.length + 100; assert.equal(savePhoto(FILE), true); const p = won(LEVELS.length);
  assert.equal(saveFirst({ ...p, met: ["ghost", "word", "pitch"], team: ["ghost", "word"] }), true);
  assert.equal(loadProgress().team?.length, 2); assert.equal(loadPhoto(), null); room = Infinity;
});
