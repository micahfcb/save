import { test } from "node:test";
import assert from "node:assert/strict";
import type { GameState } from "../src/contract.ts";
import { MOST_PALS, added, afterLoss, afterWin, erased, fresh, goalsFor, helpFor, nextLevel, openLevels, reached, repaired, setupFor, starsOf, tallyOf, type Progress } from "../src/game/progress.ts";
import { LEVELS } from "../src/worlds/index.ts";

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
  assert.equal(openLevels(p, levels), 1); assert.equal(nextLevel(p, levels), 0);
  p = afterWin(p, 0, [true, false, true], 18);
  assert.equal(openLevels(p, levels), 2); assert.equal(nextLevel(p, levels), 1); assert.equal(p.pals, 18);
  p = afterWin(p, 0, [true, true, false], 6);
  assert.equal(starsOf(p, LEVELS[0]), 3); assert.equal(p.pals, 18, "a shorter run takes no pal away");
  assert.equal(afterWin(p, 0, [true, true, false], 80).pals, MOST_PALS);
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
