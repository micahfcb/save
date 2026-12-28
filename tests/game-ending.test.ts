import { test } from "node:test";
import assert from "node:assert/strict";

/** A storage with little room, as in a browser that is shared with other games. */
const kept = new Map<string, string>(); let room = Infinity, blocked = false;
const used = (but: string) => [...kept].reduce((n, [k, v]) => n + (k === but ? 0 : v.length), 0);
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
  getItem: (k: string) => kept.get(k) ?? null, removeItem: (k: string) => { kept.delete(k); },
  setItem: (k: string, v: string) => { if (blocked) throw new DOMException("blocked", "SecurityError"); if (used(k) + v.length > room) throw new DOMException("full", "QuotaExceededError"); kept.set(k, v); },
} });
const { erased, fresh, isOpen, nextLevel, keyOf, loadProgress, repaired } = await import("../src/game/progress.ts");
const { erasePhotos, loadPhoto, loadPhotos, saveFirst, savePhoto } = await import("../src/game/photo.ts");
const { partied, partiesDue } = await import("../src/game/rooms.ts");
const { lastSlot, levelAt, levelNear, photoAt, photoSlot, slotOf, stops } = await import("../src/worlds/slots.ts");
const { LEVELS } = await import("../src/worlds/index.ts");

const won = (n: number) => ({ ...fresh(), levels: Object.fromEntries(LEVELS.slice(0, n).map((l) => [keyOf(l), [true, false, false] as [boolean, boolean, boolean]])) });
const FILE = `data:image/jpeg;base64,${"A".repeat(5000)}`;

test("a room has its party when its ten pictures are won, in any order, and only once", () => {
  const p = won(20), but = (at: number) => { const levels = { ...p.levels }; delete levels[keyOf(LEVELS[at])]; return { ...p, levels }; };
  assert.deepEqual(partiesDue(won(9)), []); assert.deepEqual(partiesDue(won(10)), [0]); assert.deepEqual(partiesDue(p), [0, 1]); assert.deepEqual(partiesDue(but(3)), [1], "the second room may be the first that is full");
  assert.deepEqual(partiesDue(partied(p, 0)), [1]); assert.deepEqual(partiesDue(partied(partied(p, 1), 0)), []); assert.deepEqual(partied(partied(p, 1), 0).parties, [0, 1]);
  assert.deepEqual(partiesDue(won(14), LEVELS.slice(0, 14)), [0]); assert.deepEqual(partiesDue(won(9), LEVELS.slice(0, 9)), [], "nine pictures are no full room");
  assert.deepEqual(repaired({ parties: [1, 1, "x", 0, -4] }).parties, [0, 1]); assert.equal("parties" in repaired({ parties: "no" }), false); assert.equal("parties" in erased(partied(p, 0)), false);
});
test("whoever has won the first nine and seen their party loses nothing", () => {
  const nine = LEVELS.slice(0, 9), p = repaired({ ...won(9), ended: true });
  assert.equal(p.ended, true); assert.equal(repaired({ ended: 11 }).ended, 11); assert.equal(repaired({ hall: 10 }).hall, 10); assert.deepEqual(partiesDue(p), []);
  assert.equal(nextLevel(p), 9); for (let i = 0; i < nine.length + 2; i++) assert.ok(isOpen(p, i)); assert.deepEqual(partiesDue({ ...p, levels: won(10).levels }), [0], "with the tenth picture comes the party of the whole room");
});
test("every picture has its place, and behind each full room is one for its photo", () => {
  assert.deepEqual([0, 9, 10, 19, 20, 99].map(slotOf), [1, 10, 12, 21, 23, 109]); for (let i = 0; i < 100; i++) { assert.equal(levelAt(slotOf(i)), i); assert.equal(photoAt(slotOf(i)), -1); }
  assert.deepEqual([0, 1, 2].map(photoSlot), [0, 11, 22]); assert.equal(photoAt(22), 2); assert.equal(levelAt(11), -1); assert.equal(levelNear(11), 9); assert.equal(levelNear(0), 0);
  assert.equal(lastSlot(9, 1), 10); assert.equal(lastSlot(10, 0), 11); assert.equal(lastSlot(10, 1), 12); assert.equal(lastSlot(22, 1), 25);
  assert.deepEqual(stops([null], 13), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13]); assert.deepEqual(stops(["a", "b"], 13), Array.from({ length: 14 }, (_, i) => i));
});
test("the photo is kept beside the progress, and a broken one is no photo", () => {
  assert.equal(loadPhoto(0), null); assert.equal(savePhoto(0, FILE), true); assert.equal(loadPhoto(0), FILE); assert.equal(kept.size, 1);
  erasePhotos(); assert.equal(loadPhoto(0), null); assert.equal(kept.size, 0);
  savePhoto(0, "nonsense"); assert.equal(loadPhoto(0), null); erasePhotos();
});
test("without room for the photo the progress stays whole, and the photo is there until the page is closed", () => {
  room = 3000; const p = { ...won(LEVELS.length), ended: true as const };
  assert.equal(saveFirst(p), true); assert.equal(savePhoto(0, FILE), false);
  assert.deepEqual(loadProgress(), p); assert.equal(loadPhoto(0), FILE); assert.equal(kept.size, 1);
  erasePhotos(); room = Infinity;
});
test("when the progress has no room any more, the photo goes", () => {
  kept.clear(); room = FILE.length + 100; assert.equal(savePhoto(0, FILE), true); const p = won(LEVELS.length);
  assert.equal(saveFirst({ ...p, met: ["ghost", "word", "pitch"], team: ["ghost", "word"] }), true);
  assert.equal(loadProgress().team?.length, 2); assert.equal(loadPhoto(0), null); room = Infinity;
});
test("the photos of the rooms lie beside the one of the nine, and they make room before it", () => {
  kept.clear(); room = Infinity; savePhoto(0, FILE); savePhoto(1, FILE); savePhoto(2, FILE); assert.deepEqual(loadPhotos().map((f) => !!f), [true, true, true, ...Array(8).fill(false)]); assert.ok(kept.has("save:v1:photo"), "the key of the first game");
  room = FILE.length * 2 + 100; assert.equal(saveFirst(won(LEVELS.length)), true); assert.ok(loadPhoto(0)); assert.equal(loadPhoto(2), null);
  erasePhotos(); assert.equal(loadPhotos().some(Boolean), false); room = Infinity;
});

test("unavailable writes do not erase earned photos or roll back the current game", () => {
  kept.clear(); room = Infinity;
  assert.ok(saveFirst(won(3)));
  assert.ok(savePhoto(0, FILE));
  blocked = true;
  try {
    const next = won(4);
    assert.equal(saveFirst(next), false);
    assert.equal(loadPhoto(0), FILE);
    assert.deepEqual(loadProgress(), next);
  } finally {
    blocked = false;
    erasePhotos();
    kept.clear();
  }
});

test("a crowded hundred-level save keeps the photo and all four star combinations", () => {
  kept.clear();
  room = Infinity;
  const p = won(100);
  for (let i = LEVELS.length; i < 100; i++) p.levels[`painting${i}-1`] = [true, false, false];
  const keys = Object.keys(p.levels);
  for (let i = 0; i < 4; i++) p.levels[keys[i]] = [true, Boolean(i & 1), Boolean(i & 2)];
  const before = structuredClone(p);
  try {
    assert.equal(savePhoto(0, FILE), true);
    room = used("") + 3000;
    assert.ok(JSON.stringify(p).length > 3000);
    assert.equal(saveFirst(p), true);
    assert.equal(loadPhoto(0), FILE);
    assert.deepEqual(p, before);
    assert.deepEqual(loadProgress(), before);
    const raw = JSON.parse(kept.get("save:v1")!);
    assert.deepEqual(raw.levels[keys[0]], [true]);
    assert.deepEqual(repaired(raw), before);
    room = Infinity;
    assert.ok(saveFirst(before));
    assert.deepEqual(loadProgress(), before);
  } finally {
    room = Infinity;
    erasePhotos();
  }
});
