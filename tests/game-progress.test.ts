import { test } from "node:test";
import assert from "node:assert/strict";
import type { GameState } from "../src/contract.ts";
import { MOST_PALS, added, afterLoss, afterWin, erased, fresh, goalsFor, helpFor, isOpen, levelAfter, nextLevel, reached, repaired, setupFor, starsOf, tallyOf, type Progress } from "../src/game/progress.ts";
import { createWorld } from "../src/sim/index.ts";
import { COMING, LEVELS, type Level } from "../src/worlds/index.ts";

const boss = (stage: number) => ({ wave: 4, waves: 3, boss: { stage } }) as GameState, wave = (n: number) => ({ wave: n, waves: 3, boss: null }) as GameState;

test("a broken save loses only what is broken", () => {
  assert.deepEqual(repaired(null), fresh());
  const p = repaired({ levels: { "painting-1": [true, "yes", true], bad: 7 }, pals: 999, losses: { "painting-1": -4 }, streak: "x", volumes: { music: false, voice: 3 }, begun: { key: "painting-1", wave: 2.2, bossStage: 9 }, quality: 2.5 });
  assert.deepEqual(p.levels, { "painting-1": [true, false, true] });
  assert.equal(p.pals, MOST_PALS); assert.equal(p.losses["painting-1"], 0); assert.equal(p.streak, 0);
  assert.deepEqual(p.volumes, { music: false, effects: true, voice: true });
  assert.deepEqual(p.begun, { key: "painting-1", wave: 2, tricks: 0, turned: 0, bossStage: 3 }); assert.equal(p.quality, undefined);
});
test("three artworks that nobody has tried are open, a win keeps the best stars, and keeps the pals", () => {
  const levels = [LEVELS[0], { world: "comic", round: 1 } as const, { world: "popup", round: 1 } as const, { world: "tin", round: 1 } as const, { world: "felt", round: 1 } as const];
  let p = fresh();
  const open = () => levels.map((_, i) => isOpen(p, i, levels));
  assert.deepEqual(open(), [true, true, true, false, false]); assert.equal(nextLevel(p, levels), 0);
  p = afterWin(p, 0, [true, false, true], 18);
  assert.deepEqual(open(), [true, true, true, true, false]); assert.equal(nextLevel(p, levels), 1); assert.equal(p.pals, 18);
  p = afterWin(p, 0, [true, true, false], 6);
  assert.equal(starsOf(p, LEVELS[0]), 3); assert.equal(p.pals, 18, "a shorter run takes no pal away");
  assert.equal(afterWin(p, 0, [true, true, false], 80).pals, MOST_PALS);
});
test("levels that come later between finished ones lock nothing", () => {
  const before: Level[] = [{ world: "painting", round: 1 }, { world: "tin", round: 1 }], levels: Level[] = [before[0], { world: "comic", round: 1 }, { world: "popup", round: 1 }, before[1], ...(["felt", "mosaic", "chalk", "crayon"] as const).map((world): Level => ({ world, round: 1 }))];
  const open = (p: Progress) => levels.map((_, i) => +isOpen(p, i, [...levels])).join("");
  // Saves as the first release wrote them.
  const old = (more: object) => repaired({ pals: 18, streak: 1, volumes: { music: true, effects: true, voice: true }, losses: { "painting-1": 0 }, ...more });
  const one = old({ levels: { "painting-1": [true, false, true] } }), both = old({ levels: { "painting-1": [true, false, true], "tin-1": [true, true, true] } });
  assert.equal(open(one), "11110000"); assert.equal(open(both), "11111000"); assert.equal(starsOf(both, before[1]), 3);
  assert.equal(open(old({ levels: one.levels, begun: { key: "tin-1", wave: 2, tricks: 0, turned: 0 } })), "11110000", "begun and not finished stays open");
  assert.equal(open(old({ levels: one.levels, losses: { "tin-1": 1 } })), "11111000", "whoever has lost in one gets another");
  assert.equal(open(old({ levels: one.levels, begun: { key: "chalk-1", wave: 2 } })), "11110010", "nothing that was begun is locked again"); assert.equal(open(old({ levels: one.levels, losses: { "tin-1": 2, "comic-1": 1, "popup-1": 3 } })), "11111110", "stuck at three: three others are open");
  // The way after a win: on to the next one that is open and not finished, and from the last one back to those that lie before.
  const after = (p: Progress, i: number) => levelAfter(p, i, [...levels]);
  assert.equal(after(one, 0), 1); assert.equal(after(both, 3), 4); assert.equal(after(old({ levels: Object.fromEntries(["painting", "tin", "felt", "mosaic", "chalk", "crayon"].map((w) => [`${w}-1`, [true, true, true]])) }), 7), 1);
  const all = old({ levels: Object.fromEntries(levels.map((l) => [`${l.world}-${l.round}`, [true, true, true]])) });
  assert.equal(after(all, 1), 2); assert.equal(after(all, 7), null);
  const played = reached(reached(one, 1, wave(1), { tricks: 0, turned: 0 }), 0, wave(1), { tricks: 0, turned: 0 });
  assert.ok(isOpen(played, 1), "to begin another level does not close it");
});
test("a loss goes on at the same wave, or at the same stage of the boss", () => {
  let p = afterLoss(reached(fresh(), 0, wave(2), { tricks: 1, turned: 2 }), 0);
  assert.deepEqual(setupFor(p, 0, 1).from, { wave: 2 }); assert.equal(setupFor(p, 0, 1).losses, 1);
  p = afterLoss(reached(p, 0, boss(2), { tricks: 4, turned: 3 }), 0);
  const s = setupFor(p, 0, 1); assert.deepEqual(s.from, { wave: 4, bossStage: 2 }); assert.equal(s.losses, 2);
  assert.deepEqual(tallyOf(p, 0), { tricks: 4, turned: 3 });
  assert.deepEqual(goalsFor(added(tallyOf(p, 0), { stars: 0, tricks: 2, turned: 0, caught: 0 })), [true, true, false]);
  const won = afterWin(p, 0, [true, true, false], 9); assert.equal(won.begun, undefined); assert.equal(setupFor(won, 0, 1).from, undefined);
});
test("help is quiet and follows the last results", () => {
  let p: Progress = fresh(); assert.equal(helpFor(p), 0);
  p = afterLoss(p, 0); assert.equal(helpFor(p), 0); p = afterLoss(p, 0); assert.equal(helpFor(p), -1);
  p = afterWin(p, 0, [true, false, false], 5); assert.equal(helpFor(p), 0, "one win ends the help");
  p = afterWin(afterWin(p, 0, [true, false, false], 5), 0, [true, false, false], 5); assert.equal(helpFor(p), 1);
  assert.equal(setupFor(fresh(), 0, 1, true).help, 1);
});
test("only the very first level teaches the controls", () => {
  assert.equal(setupFor(fresh(), 0, 1).first, true);
  assert.equal(setupFor(afterWin(fresh(), 0, [true, false, false], 5), 0, 1).first, undefined);
});
test("starting over keeps the switches for sound", () => {
  const p = { ...afterWin(fresh(), 0, [true, true, true], 20), volumes: { music: false, effects: true, voice: false } };
  assert.deepEqual(erased(p), { ...fresh(), volumes: p.volumes });
});

test("a save goes on after the last level that was won", () => {
  const save = (n: number) => repaired({ pals: 23, losses: {}, levels: Object.fromEntries(LEVELS.slice(0, n).map((l) => [`${l.world}-1`, [true, true, false]])) });
  for (let n = 0; n < LEVELS.length; n++) {
    const p = save(n); assert.equal(nextLevel(p), n); assert.equal(p.pals, 23);
    assert.deepEqual(LEVELS.map((_, i) => isOpen(p, i)), LEVELS.map((_, i) => i <= n + 2)); assert.deepEqual(LEVELS.map((l) => starsOf(p, l)), LEVELS.map((_, i) => (i < n ? 2 : 0)));
  }
  assert.equal(levelAfter(save(4), 0), 4); assert.equal(levelAfter(save(LEVELS.length), LEVELS.length - 1), null);
});

test("every level has its own boss, and the covered pictures are none of the levels", () => {
  assert.deepEqual(LEVELS.map((l) => l.world).slice(0, 6), ["painting", "comic", "popup", "tin", "felt", "mosaic"]);
  assert.equal(new Set(LEVELS.map((l) => l.world)).size, LEVELS.length); assert.ok(LEVELS.every((l) => l.round === 1));
  assert.ok(COMING.every((w) => !LEVELS.some((l) => l.world === w)));
});

test("a save from the time of the rounds: every level that was won stays won, with the best stars of all its rounds", () => {
  const old = ["painting", "comic", "popup"].flatMap((w) => [1, 2, 3].map((r) => [`${w}-${r}`, [true, r === 2, r === 3]]));
  const p = repaired({ pals: 37, streak: 3, losses: {}, levels: Object.fromEntries(old), begun: { key: "popup-3", wave: 2 } });
  assert.deepEqual(Object.keys(p.levels), ["painting-1", "comic-1", "popup-1"]); assert.equal(p.pals, 37);
  assert.deepEqual(LEVELS.slice(0, 3).map((l) => starsOf(p, l)), [3, 3, 3]);
  assert.equal(nextLevel(p), 3); assert.equal(isOpen(p, 6), false); assert.equal(setupFor(p, 3, 1).from, undefined); assert.equal(levelAfter(p, 2), 3);
});

test("whoever has begun a sock or an octopus of a later round goes on with the next boss", () => {
  const won = (...keys: string[]) => repaired({ pals: 41, levels: Object.fromEntries(keys.map((k) => [k, [true, false, false]])) });
  const first = ["painting-1", "comic-1", "popup-1", "tin-1", "felt-1"];
  assert.equal(nextLevel(won(...first, "felt-2")), 5); assert.equal(nextLevel(won(...first)), 5); assert.equal(nextLevel(won(...first, "felt-2", "felt-3", "mosaic-1", "mosaic-2")), Math.min(6, LEVELS.length - 1));
});

test("what was learned about the grab button and the broken ring is kept, and anything else there is dropped", () => {
  const p = repaired({ grab: true, danger: "yes" }); assert.equal(p.grab, true); assert.equal("danger" in p, false); assert.equal(repaired({ danger: true }).danger, true);
});

test("a save from the time of three waves starts at the same wave, and at the same stage of the boss, also where there are more waves now", () => {
  LEVELS.forEach((l, i) => {
    const old = (begun: object) => createWorld(setupFor(repaired({ levels: {}, pals: 41, begun: { key: `${l.world}-${l.round}`, tricks: 0, turned: 0, ...begun } }), i, 1)).state;
    for (const n of [1, 2, 3]) { const s = old({ wave: n }); assert.equal(s.wave, n, l.world); assert.equal(s.waves >= 3, true); assert.ok(s.units.length <= 44); }
    // He was at the boss: wave 4 of 3, with a stage.
    for (const stage of [1, 2, 3]) { const s = old({ wave: 4, bossStage: stage }); assert.equal(s.wave, s.waves, l.world); assert.ok(s.units.length <= 44); }
    assert.equal(old({ wave: 99 }).wave, old({ wave: 1 }).waves, "never past the last wave");
  });
  const p = afterWin(reached(fresh(), 5, { wave: 5, waves: 5, boss: null }, { tricks: 0, turned: 0 }), 5, [true, true, true], 71);
  assert.equal(p.pals, MOST_PALS); assert.equal(p.begun, undefined);
});
