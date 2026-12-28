import assert from "node:assert/strict";
import { test } from "node:test";
import type { LevelSetup, V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { GRABBY_CHUTE, GRABBY_HIGH, GRABBY_TOYS } from "../src/worlds/plushmountain.ts";
import { active, partnerOf, setAct, type World } from "../src/sim/world.ts";
import { crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3, more: Partial<LevelSetup> = {}) =>
  createWorld(setup({ world: "plushmountain", pals: 5, from: { wave: 3, bossStage }, ...more }));
const boss = (w: World) => w.state.boss!;
const toy = (w: World, i: number) => boss(w).parts![i];
const events = (log: Log) => log.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`);

function start(n: 1 | 2 | 3): World {
  const w = make(n);
  run(w, 15, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function waitFor(w: World, act: string, seconds = 5): Log {
  const log = run(w, seconds, {}, () => boss(w).act === act);
  assert.equal(boss(w).act, act);
  return log;
}

function bait(w: World, pos: V3): void {
  put(active(w), pos[0], pos[2]);
  step(w, input({ move: [0.65, 0] }));
  waitFor(w, "aim");
}

function leave(w: World): void {
  const b = boss(w), a = active(w);
  const dx = b.x.lockX - a.pos[0], dz = b.x.lockZ + 3.3 - a.pos[2];
  const d = Math.hypot(dx, dz);
  run(w, 0.95, () => ({ move: d ? [dx / d, -dz / d] : [0, 0] }),
    () => Math.hypot(a.pos[0] - b.x.lockX, a.pos[2] - b.x.lockZ) > 2.8);
  assert.ok(Math.hypot(a.pos[0] - b.x.lockX, a.pos[2] - b.x.lockZ) > 1.8);
}

test("the short intro shows the partner baiting, gripping and snapping without damage or progress", () => {
  const w = make(1), seen = new Set<string>();
  let intro = 0;
  for (let frames = 0; frames < 900 && w.state.phase !== "boss"; frames++) {
    step(w, input());
    assert.deepEqual(w.state.warnings, []);
    if (w.state.phase !== "bossIntro") continue;
    intro += 1 / 60;
    assert.equal(boss(w).x.taken, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  for (const act of ["lock", "grip", "strain", "snap"]) assert.ok(seen.has(act), [...seen].join(", "));
  assert.ok(intro < 6.1, `the intro took ${intro} seconds`);
  assert.equal(w.state.phase, "boss");
  assert.equal(toy(w, 0).act, "ready");
  assert.equal(boss(w).stage, 1);
});

test("the shadow freezes and the heavy toy fits the jaws at floor contact", () => {
  const w = start(1), b = boss(w), plush = toy(w, 0);
  const home = [...plush.pos];
  bait(w, plush.pos);
  const ring = w.state.warnings.find((d) => d.id === b.x.m0)!;
  assert.deepEqual(ring.shape, { kind: "ring", r: 1.8 });
  assert.deepEqual(ring.pos, home);
  assert.ok(ring.dur >= 1.2);
  assert.deepEqual(b.pos, [home[0], GRABBY_HIGH, home[2]]);
  assert.deepEqual(toy(w, 4).pos, [home[0], 0.06, home[2]]);
  leave(w);
  waitFor(w, "drop");
  assert.deepEqual(toy(w, 4).pos, [home[0], 0.06, home[2]]);
  waitFor(w, "grip");
  assert.equal(b.x.toy, 0);
  assert.equal(plush.act, "held");
  assert.deepEqual(w.state.warnings, []);
  near(b.pos[1] + 0.17, plush.pos[1] + 1.02);
  waitFor(w, "strain");
  run(w, 0.45);
  assert.ok(plush.pos[1] > 0 && plush.pos[1] < 1);
  near(b.pos[1] + 0.17, plush.pos[1] + 1.02);
  waitFor(w, "track");
  assert.equal(b.stage, 2);
  assert.deepEqual(toy(w, 0).pos, GRABBY_TOYS[1][0]);
});

test("a light toy lifts and arcs into the real chute, then returns for another try", () => {
  const w = start(2), b = boss(w), plush = toy(w, 2);
  bait(w, plush.pos);
  leave(w);
  waitFor(w, "lift");
  assert.equal(b.x.toy, 2);
  assert.equal(b.x.heavy, 0);
  run(w, 0.3);
  assert.ok(plush.pos[1] > 1);
  near(b.pos[1] + 0.17, plush.pos[1] + 0.75);
  waitFor(w, "toss");
  assert.equal(plush.act, "throw");
  const tossHeight = plush.pos[1];
  run(w, 0.24);
  assert.ok(plush.pos[1] > tossHeight);
  waitFor(w, "reset");
  for (let i = 0; i < 3; i++) near(plush.pos[i], GRABBY_CHUTE[i]);
  assert.equal(plush.act, "spent");
  waitFor(w, "track");
  assert.equal(plush.act, "ready");
  assert.deepEqual(plush.pos, GRABBY_TOYS[1][2]);
  assert.equal(b.stage, 2);
  assert.equal(b.x.taken, 0);
});

test("a displaced toy and a replacement below the actual jaw height cannot latch", () => {
  const w = start(1), b = boss(w);
  bait(w, toy(w, 0).pos);
  leave(w);
  waitFor(w, "drop");
  toy(w, 0).pos[0] += 4;
  toy(w, 2).pos = [b.x.lockX, 0, b.x.lockZ];
  const log = waitFor(w, "grip");
  assert.ok(events(log).includes("miss"));
  assert.equal(b.x.toy, -1);
  assert.ok(b.x.low > toy(w, 2).pos[1] + 0.75 - 0.17);
  waitFor(w, "track");
  assert.equal(b.x.taken, 0);
  assert.deepEqual(toy(w, 0).pos, GRABBY_TOYS[0][0]);
  assert.deepEqual(toy(w, 2).pos, GRABBY_TOYS[0][2]);
});

test("either heavy can go first, and both a hit and an empty drop preserve progress", () => {
  const w = start(3), b = boss(w);
  bait(w, toy(w, 1).pos);
  leave(w);
  waitFor(w, "track");
  assert.equal(b.x.taken, 2);
  assert.equal(toy(w, 1).act, "spent");
  assert.equal(toy(w, 0).act, "ready");

  bait(w, toy(w, 0).pos);
  const a = active(w), hearts = a.hearts!;
  assert.ok(events(waitFor(w, "grip")).includes("miss"));
  assert.equal(a.hearts, hearts - 1);
  assert.equal(b.x.toy, -1);
  waitFor(w, "track");
  assert.equal(b.x.taken, 2);
  assert.equal(toy(w, 0).act, "ready");

  bait(w, [0, 0, 8]);
  leave(w);
  assert.ok(events(waitFor(w, "grip")).includes("miss"));
  waitFor(w, "track");
  assert.equal(b.x.taken, 2);
  assert.equal(toy(w, 1).act, "spent");

  bait(w, toy(w, 0).pos);
  leave(w);
  waitFor(w, "dizzy");
  assert.equal(b.x.taken, 3);
  assert.equal(w.state.phase, "boss");
  put(active(w), b.pos[0], b.pos[2] + 0.7);
  run(w, 0.8, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("switching heroes cannot turn a hit on the bait hero into a snap", () => {
  const w = start(1), b = boss(w);
  const baitHero = active(w), next = partnerOf(w)!;
  bait(w, toy(w, 0).pos);
  put(next, b.x.lockX, b.x.lockZ + 3.4);
  step(w, input({ pick: next.id }));
  assert.equal(active(w).id, next.id);
  const log = run(w, 4, () => {
    put(baitHero, b.x.lockX, b.x.lockZ);
    return {};
  }, () => b.act === "grip");
  assert.equal(b.act, "grip");
  assert.ok(events(log).includes("miss"));
  assert.equal(b.x.toy, -1);
  assert.equal(b.x.taken, 0);
});

test("a missed escape gives the player more time on the next attempt", () => {
  const w = start(1), b = boss(w);
  bait(w, toy(w, 0).pos);
  const warning = w.state.warnings.find((d) => d.id === b.x.m0)!.dur;
  waitFor(w, "track");
  const a = active(w), bear = toy(w, 0).pos;
  assert.ok(Math.hypot(a.pos[0] - bear[0], a.pos[2] - bear[2]) > 1.8);
  const hearts = a.hearts;
  assert.ok(!events(run(w, 12)).includes("lock"));
  assert.equal(a.hearts, hearts);
  bait(w, toy(w, 0).pos);
  assert.ok(w.state.warnings.find((d) => d.id === b.x.m0)!.dur > warning);
  leave(w);
  waitFor(w, "track");
  assert.equal(b.stage, 2);
});

test("after a miss the first bear gives the player a wider bait spot inside the ring", () => {
  const w = start(1), b = boss(w), bear = toy(w, 0).pos;
  const beside: V3 = [bear[0] + 2.1, 0, bear[2]];
  bait(w, beside);
  assert.ok(Math.abs(b.x.lockX - bear[0]) > 1.4);
  leave(w);
  assert.ok(events(waitFor(w, "grip")).includes("miss"));
  waitFor(w, "track");

  bait(w, beside);
  assert.ok(Math.abs(b.x.lockX - bear[0]) < 0.55);
  assert.ok(Math.abs(active(w).pos[0] - bear[0]) > 1.8);
  assert.ok(Math.abs(active(w).pos[0] - b.x.lockX) < 1.8);
  assert.equal(b.x.taken, 0);
  leave(w);
  waitFor(w, "track");
  assert.equal(b.stage, 2);
});

test("the partner can demonstrate a snap without earning one for the player", () => {
  const w = start(1), b = boss(w);
  const partner = partnerOf(w)!;
  assert.ok(partner);
  b.x.due = 0;
  run(w, 1, { move: [0.5, 0] }, () => b.x.teach === 1);
  assert.equal(b.x.teach, 1);
  waitFor(w, "aim");
  assert.equal(b.x.target, partner.id);
  assert.equal(b.x.m0, 0);
  waitFor(w, "snap");
  assert.equal(b.x.taken, 0);
  assert.equal(b.stage, 1);
  waitFor(w, "track");
  assert.equal(b.x.teach, 0);
  assert.equal(toy(w, 0).act, "ready");
  assert.equal(w.state.phase, "boss");
  bait(w, toy(w, 0).pos);
  leave(w);
  waitFor(w, "track");
  assert.equal(b.stage, 2);
});

test("ball and bombs cannot make the claw give in", () => {
  const w = start(1), b = boss(w);
  run(w, 0.5, { action: true });
  assert.equal(w.boss!.ball(w, 0, 0, 0, 0), null);
  assert.equal(w.boss!.bomb(w, 0, 0, 100), false);
  assert.equal(b.stage, 1);
  assert.equal(b.x.taken, 0);
});

test("a prize spring settles one crook and comes back for the next", () => {
  const w = stage(0, 9, { world: "plushmountain" });
  const spring = w.state.idea!.parts!.find((p) => p.act === "ready")!;
  assert.ok(spring);
  const crookAtSpring = crook(w, "sneak", spring.pos[0], spring.pos[2]);
  run(w, 0.5);
  assert.equal(spring.act, "ready");
  assert.notEqual(crookAtSpring.act, "dizzy");
  const result = run(w, 2, () => {
    put(crookAtSpring, spring.pos[0], spring.pos[2]);
    return {};
  }, () => spring.act === "used");
  assert.equal(spring.act, "used");
  assert.equal(crookAtSpring.act, "dizzy");
  assert.ok(events(result).includes("caught"));
  put(crookAtSpring, 15, 10);
  setAct(crookAtSpring, "dizzy", 20);
  run(w, spring.dur + 0.1);
  assert.equal(spring.act, "ready");
});

test("the hero claw grabs just one crook below the pads and puts him back down dizzy", () => {
  const w = stage(0, 7, { world: "plushmountain", team: ["grabby", "sprinkle"] });
  const first = crook(w, "shield", 0, 2);
  const second = crook(w, "sneak", 0.95, 2);
  const press = run(w, 0.8, (t) => {
    put(first, 0, 2);
    put(second, 0.95, 2);
    return { action: t < 0.09 };
  }, () => w.state.powers?.[0]?.act === "hoist");
  const shot = w.state.powers?.[0]!;
  assert.equal(shot.act, "hoist");
  assert.deepEqual(shot.units, [first.id]);
  assert.equal(first.act, "carried");
  near(shot.pos[1], 0.62);
  assert.ok(press.all.some(({ e }) => e.type === "power" && e.what === "hit" && e.hits === 1));
  assert.equal(press.all.filter(({ e }) => e.type === "dizzy").length, 0);
  run(w, 0.22);
  assert.ok(first.pos[1] > 0.5);
  near(shot.pos[1] - first.pos[1], 0.62);
  const released = run(w, 0.66);
  assert.equal(first.act, "dizzy");
  assert.notEqual(second.act, "dizzy");
  assert.equal(first.pos[1], 0);
  assert.equal(w.state.powers?.length, 0);
  assert.equal(released.all.filter(({ e }) => e.type === "dizzy").length, 1);
});

test("after repeated misses a break holds claw and warning together without awarding a bear", () => {
  const w = start(1), b = boss(w);
  b.x.misses = 2;
  bait(w, toy(w, 0).pos);
  run(w, 6);
  assert.equal(b.act, "aim");
  const d = w.state.warnings.find(d => d.id === b.x.m0)!;
  assert.ok(d && d.t < d.dur && Math.abs(d.t - b.t) < 0.04);
  assert.equal(b.x.taken, 0);
  leave(w);
  waitFor(w, "strain");
  assert.equal(b.x.taken, 0);
});
