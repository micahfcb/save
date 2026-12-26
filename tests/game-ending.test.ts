import { test } from "node:test";
import assert from "node:assert/strict";

/** A storage with little room, as in a browser that is shared with other games. */
const kept = new Map<string, string>(); let room = Infinity;
const used = (but: string) => [...kept].reduce((n, [k, v]) => n + (k === but ? 0 : v.length), 0);
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
  getItem: (k: string) => kept.get(k) ?? null, removeItem: (k: string) => { kept.delete(k); },
  setItem: (k: string, v: string) => { if (used(k) + v.length > room) throw new Error("full"); kept.set(k, v); },
} });
const { erased, fresh, hasNew, isOpen, nextLevel, isFinale, keyOf, loadProgress, repaired } = await import("../src/game/progress.ts");
const { erasePhoto, loadPhoto, saveFirst, savePhoto } = await import("../src/game/photo.ts");
const { LEVELS } = await import("../src/worlds/index.ts");

const won = (n: number) => ({ ...fresh(), levels: Object.fromEntries(LEVELS.slice(0, n).map((l) => [keyOf(l), [true, false, false] as [boolean, boolean, boolean]])) });
const FILE = `data:image/jpeg;base64,${"A".repeat(5000)}`;

test("the ending comes when every artwork is won and none is covered, in any order, and only once", () => {
  assert.equal(isFinale(won(LEVELS.length - 1), LEVELS, 0), false); assert.equal(isFinale(won(LEVELS.length), LEVELS, 0), true);
  assert.equal(isFinale(won(LEVELS.length), LEVELS, 1), false, "an artwork is still under its cloth");
  assert.equal(isFinale({ ...won(LEVELS.length), ended: LEVELS.length }, LEVELS, 0), false);
  assert.equal(repaired({ ended: true }).ended, true); assert.equal("ended" in repaired({ ended: 1 }), false); assert.equal("ended" in erased({ ...won(2), ended: true }), false);
});
test("whoever has won the first nine and seen the ending loses nothing when levels come", () => {
  const nine = LEVELS.slice(0, 9), more = [...nine, { world: "bathroom", round: 1 }, { world: "storm", round: 1 }] as typeof LEVELS, p = repaired({ ...won(9), ended: true });
  assert.equal(isFinale(p, nine, 0), false, "not twice for the same nine"); assert.equal(isFinale(p, more, 1), false, "none while more are coming");
  assert.equal(nextLevel(p, more), 9); assert.ok(isOpen(p, 9, more)); assert.ok(!isOpen(p, 10, more)); for (let i = 0; i < 9; i++) assert.ok(isOpen(p, i, more));
  assert.ok(hasNew(p, more)); assert.ok(!hasNew({ ...p, hall: 11 }, more), "announced once"); assert.ok(!hasNew(p, nine)); assert.ok(!hasNew(won(3), more), "his next picture is an old one"); assert.ok(!hasNew(fresh(), more));
  const all = { ...p, levels: { ...p.levels, "bathroom-1": [true, true, true], "storm-1": [true, false, false] } } as typeof p;
  assert.equal(isFinale(all, more, 1), false); assert.equal(isFinale(all, more, 0), true, "after the last one it comes with everybody"); assert.equal(isFinale({ ...all, ended: 11 }, more, 0), false);
  assert.equal(repaired({ ended: 11 }).ended, 11); assert.equal(repaired({ hall: 10 }).hall, 10);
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
