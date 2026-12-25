import { test } from "node:test";
import assert from "node:assert/strict";
import type { GameState } from "../src/contract.ts";
import { MOST_PALS, added, afterLoss, afterWin, erased, fresh, goalsFor, helpFor, isOpen, levelAfter, nextLevel, reached, repaired, setupFor, starsOf, tallyOf, type Progress } from "../src/game/progress.ts";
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
test("a win opens the next artwork, keeps the best stars, and keeps the pals", () => {
  const levels = [LEVELS[0], { world: "comic", round: 1 } as const, { world: "popup", round: 1 } as const];
  let p = fresh();
  const open = () => levels.map((_, i) => isOpen(p, i, levels));
  assert.deepEqual(open(), [true, false, false]); assert.equal(nextLevel(p, levels), 0);
  p = afterWin(p, 0, [true, false, true], 18);
  assert.deepEqual(open(), [true, true, false]); assert.equal(nextLevel(p, levels), 1); assert.equal(p.pals, 18);
  p = afterWin(p, 0, [true, true, false], 6);
  assert.equal(starsOf(p, LEVELS[0]), 3); assert.equal(p.pals, 18, "a shorter run takes no pal away");
  assert.equal(afterWin(p, 0, [true, true, false], 80).pals, MOST_PALS);
});
test("levels that come later between finished ones lock nothing", () => {
  const before = [{ world: "painting", round: 1 }, { world: "painting", round: 2 }] as const, levels = [before[0], { world: "comic", round: 1 }, { world: "popup", round: 1 }, before[1], { world: "comic", round: 2 }] as const;
  const open = (p: Progress) => levels.map((_, i) => +isOpen(p, i, [...levels])).join("");
  // Saves as the first release wrote them.
  const old = (more: object) => repaired({ pals: 18, streak: 1, volumes: { music: true, effects: true, voice: true }, losses: { "painting-1": 0 }, ...more });
  const one = old({ levels: { "painting-1": [true, false, true] } }), both = old({ levels: { "painting-1": [true, false, true], "painting-2": [true, true, true] } });
  assert.equal(open(one), "11000"); assert.equal(open(both), "11010"); assert.equal(starsOf(both, before[1]), 3);
  assert.equal(open(old({ levels: one.levels, begun: { key: "painting-2", wave: 2, tricks: 0, turned: 0 } })), "11010", "begun and not finished stays open");
  assert.equal(open(old({ levels: one.levels, losses: { "painting-2": 1 } })), "11010");
  // The way after a win: to the first one that is not finished, also when it lies before.
  const after = (p: Progress, i: number) => levelAfter(p, i, [...levels]);
  assert.equal(after(one, 0), 1); assert.equal(after(both, 3), 1);
  const all = old({ levels: Object.fromEntries(levels.map((l) => [`${l.world}-${l.round}`, [true, true, true]])) });
  assert.equal(after(all, 1), 2); assert.equal(after(all, 4), null);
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

test("a save with the first four levels goes on in the order of ten", () => {
  const ten = [["painting", 1], ["comic", 1], ["popup", 1], ["painting", 2], ["comic", 2], ["popup", 2], ["painting", 3], ["comic", 3], ["popup", 3], ["tin", 1]].map(([world, round]) => ({ world, round })) as Level[];
  const save = (n: number) => repaired({ pals: 23, streak: 2, volumes: { music: true, effects: false, voice: true }, losses: {}, levels: Object.fromEntries(ten.slice(0, n).map((l) => [`${l.world}-${l.round}`, [true, true, false]])) });
  for (let n = 0; n <= 4; n++) {
    const p = save(n); assert.equal(nextLevel(p, ten), n); assert.equal(p.pals, 23);
    assert.equal(ten.map((_, i) => +isOpen(p, i, ten)).join(""), "1".repeat(n + 1).padEnd(10, "0")); assert.deepEqual(ten.map((l) => starsOf(p, l)), ten.map((_, i) => (i < n ? 2 : 0)));
  }
  assert.equal(levelAfter(save(4), 3, ten), 4); assert.equal(levelAfter(save(4), 0, ten), 4); assert.equal(levelAfter(save(10), 9, ten), null);
});

test("whoever has won all nine levels finds the robot open, and the covered picture is none of the levels", () => {
  const nine = LEVELS.filter((l) => ["painting", "comic", "popup"].includes(l.world)); assert.equal(nine.length, 9); assert.deepEqual(LEVELS[9], { world: "tin", round: 1 });
  const p = repaired({ pals: 37, streak: 3, losses: {}, levels: Object.fromEntries(nine.map((l) => [`${l.world}-${l.round}`, [true, true, false]])) });
  assert.equal(nextLevel(p), 9); assert.deepEqual(LEVELS.map((_, i) => isOpen(p, i)), LEVELS.map((_, i) => i <= 9)); assert.equal(p.pals, 37); assert.ok(nine.every((l) => starsOf(p, l) === 2)); assert.equal(starsOf(p, LEVELS[9]), 0);
  assert.equal(setupFor(p, 9, 1).world, "tin"); assert.equal(levelAfter(p, 8), 9); assert.ok(COMING.every((w) => !LEVELS.some((l) => l.world === w)));
});

test("whoever has won all ten levels finds the sock open, and keeps everything", () => {
  const ten = LEVELS.slice(0, 10); assert.deepEqual(LEVELS[10], { world: "felt", round: 1 });
  const p = repaired({ pals: 41, streak: 4, losses: {}, levels: Object.fromEntries(ten.map((l) => [`${l.world}-${l.round}`, [true, false, true]])) });
  assert.equal(nextLevel(p), 10); assert.deepEqual(LEVELS.map((_, i) => isOpen(p, i)), LEVELS.map((_, i) => i <= 10)); assert.equal(p.pals, 41); assert.ok(ten.every((l) => starsOf(p, l) === 2)); assert.equal(starsOf(p, LEVELS[10]), 0);
  assert.equal(levelAfter(p, 9), 10); assert.equal(setupFor(p, 10, 1).world, "felt");
});

test("the sock comes three times in a row, each time after a win", () => {
  assert.deepEqual(LEVELS.slice(10, 13), [1, 2, 3].map((round) => ({ world: "felt", round })));
  let p = repaired({ pals: 41, streak: 0, losses: {}, levels: Object.fromEntries(LEVELS.slice(0, 11).map((l) => [`${l.world}-${l.round}`, [true, true, true]])) });
  assert.equal(nextLevel(p), 11); assert.equal(isOpen(p, 12), false); p = afterWin(p, 11, [true, false, false], 5);
  assert.equal(nextLevel(p), 12); assert.equal(setupFor(p, 12, 1).round, 3); assert.equal(starsOf(p, LEVELS[10]), 3);
});

test("whoever has won all thirteen levels finds the octopus open, and keeps everything", () => {
  const before = LEVELS.slice(0, 13); assert.deepEqual(LEVELS[13], { world: "mosaic", round: 1 });
  const p = repaired({ pals: 41, streak: 2, losses: {}, levels: Object.fromEntries(before.map((l) => [`${l.world}-${l.round}`, [true, true, false]])) });
  assert.equal(nextLevel(p), 13); assert.ok(isOpen(p, 13)); assert.equal(p.pals, 41); assert.ok(before.every((l) => starsOf(p, l) === 2)); assert.equal(starsOf(p, LEVELS[13]), 0);
  assert.equal(levelAfter(p, 12), 13); assert.equal(setupFor(p, 13, 1).world, "mosaic");
});
