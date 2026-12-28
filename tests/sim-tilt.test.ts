import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, GameEvent } from "../src/contract.ts";
import { createWorld } from "../src/sim/index.ts";
import { FIRST, POCKET } from "../src/sim/flippers.ts";
import { flatDist, partnerOf, setAct, type World } from "../src/sim/world.ts";
import { tilt as signs } from "../src/ui/bosses/tilt.ts";
import { BALL_R, BUMPERS, FLIPPERS, PADS, POCKETS, ROUTES } from "../src/worlds/pinball.ts";
import { active, crook, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: Boss["stage"] = 1) => {
  const w = createWorld(setup({ world: "pinball", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const eventOf = (name: string) => ({ e }: { e: GameEvent }) => e.type === "boss" && e.what === name;
const pad = (w: World, i: number) => put(active(w), PADS[i][0], PADS[i][2]);

test("the safe introduction arms a flipper and sinks the star", () => {
  const w = createWorld(setup({ world: "pinball", pals: 5, from: { wave: 3, bossStage: 1 } }));
  let show = 0;
  const log = run(w, 10, () => {
    if (w.state.phase === "bossIntro") show += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.ok(show > 5 && show < 6.1);
  for (const name of ["light", "arm", "flip", "sink"]) assert.ok(log.all.some(eventOf(name)), name);
  assert.equal(w.state.boss!.x.total, 0);
});

test("standing on the matching pad early arms a shot from the actual flipper", () => {
  const w = start(), b = w.state.boss!;
  pad(w, 0);
  const shot = run(w, 4, {}, () => b.act === "shot");
  assert.ok(shot.all.some(eventOf("arm")));
  const e = shot.all.find(eventOf("flip"))!.e;
  assert.ok(e.type === "boss");
  assert.deepEqual(e.pos, FLIPPERS[0]);
  assert.deepEqual(b.parts![FIRST].pos, FLIPPERS[0]);
  assert.equal(b.parts![0].act, "flip");
  assert.equal(b.x.arm, 0);
  const success = run(w, 3, {}, () => b.x.sunk === 1);
  assert.ok(success.all.some(eventOf("sink")));
  assert.equal(b.x.earned, 1);
});

test("the wrong flipper visibly rebounds from a sleeping pocket", () => {
  const w = start(), b = w.state.boss!;
  pad(w, 1);
  const wrong = run(w, 6, {}, () => b.act === "rim");
  assert.ok(wrong.all.some(eventOf("bank")));
  const e = wrong.all.find(eventOf("rim"))!.e;
  assert.ok(e.type === "boss");
  assert.deepEqual(e.pos, POCKETS[1]);
  assert.equal(b.x.earned, 0);
  assert.equal(b.x.lit, 0);
  assert.equal(w.state.warnings.length, 0);
});

test("a bank shot changes the lit pocket and a later miss preserves the earned pocket", () => {
  const w = start(2), b = w.state.boss!;
  pad(w, 1);
  const bank = run(w, 6, {}, () => b.x.sunk === 2);
  assert.ok(bank.all.some(eventOf("bank")));
  assert.ok(bank.all.some(eventOf("sink")));
  assert.equal(b.x.lit, 0);
  assert.equal(b.parts![POCKET].act, "sleep");
  const wrong = run(w, 8, {}, () => b.act === "rim");
  assert.ok(wrong.all.some(eventOf("rim")));
  assert.equal(b.x.sunk, 2);
  assert.equal(b.x.earned, 1);
  assert.equal(b.parts![POCKET + 1].act, "earned");
  pad(w, 0);
  run(w, 8, {}, () => b.x.sunk === 3);
  assert.equal(b.x.earned, 2);
});

test("the last round adds a second ball and awards a jackpot after both player shots", () => {
  const w = start(3), b = w.state.boss!;
  const extra = run(w, 4, {}, () => b.x.extra === 1);
  assert.ok(extra.all.some(eventOf("multiball")));
  assert.equal(b.parts![FIRST + 1].act, "return");
  assert.equal(b.x.earned, 0);
  pad(w, 2);
  const moon = run(w, 10, {}, () => (b.x.sunk & 4) !== 0);
  assert.ok(moon.all.some(eventOf("sink")));
  assert.equal(b.x.lit, 1);
  assert.equal(b.x.earned, 1);
  pad(w, 1);
  const bank = run(w, 10, {}, () => b.act === "jackpot");
  assert.ok(bank.all.some(eventOf("jackpot")));
  assert.equal(b.x.earned, 2);
  assert.equal(b.x.sunk, 6);
  assert.equal(b.x.total, 2);
  run(w, 4, {}, () => b.act === "dizzy");
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.15, t => ({ grab: t < 0.12 }));
  assert.equal(b.act, "carried");
});

test("multiball arms immediately but a moving hero must settle before firing", () => {
  const w = start(3), b = w.state.boss!;
  const running = run(w, 5, () => { pad(w, 2); return { move: [1, 0] }; });
  assert.ok(running.all.some(eventOf("arm")));
  assert.ok(!running.all.some(eventOf("flip")));
  assert.equal(b.parts![2].act, "charge");
  assert.equal(b.x.settle, 0);
  pad(w, 2);
  const stop = run(w, 0.8);
  assert.ok(stop.all.some(eventOf("flip")));
  assert.equal(b.x.settle, 1);
});

test("a partner can demonstrate round one but cannot score a final-round shot", () => {
  const w = start(), b = w.state.boss!;
  b.x.vain = b.x.due;
  const demo = run(w, 9, t => ({ move: [t < 0.25 ? 1 : 0, 0] }), () => b.x.earned === 1);
  assert.ok(demo.all.some(eventOf("teach")));
  assert.ok(demo.all.some(eventOf("flip")));
  assert.equal(b.x.earned, 1);

  const final = start(3), last = final.state.boss!;
  last.x.vain = last.x.due;
  const helper = partnerOf(final)!;
  const noShot = run(final, 10, t => {
    put(helper, PADS[2][0], PADS[2][2]);
    return { move: [t < 0.25 ? 1 : 0, 0] };
  });
  assert.ok(noShot.all.some(eventOf("teach")));
  assert.ok(!noShot.all.some(eventOf("flip")));
  assert.equal(last.x.earned, 0);
});

test("an idle pop is announced, and stepping on a flipper cancels it", () => {
  const w = start(), b = w.state.boss!;
  const warn = run(w, 12, {}, () => b.x.m0 > 0);
  assert.ok(warn.all.some(eventOf("warn")));
  assert.ok(w.state.warnings[0].dur >= 1.2);
  pad(w, 0);
  const safe = run(w, 2.5);
  assert.equal(w.state.warnings.length, 0);
  assert.ok(!safe.all.some(eventOf("bump")));
});

test("the wave pad shoots a practice ball that stuns a crook in its lane", () => {
  const [x, , z] = PADS[0];
  const w = stage(x, z, { world: "pinball" });
  const c = crook(w, "shield", -5.55, -0.9);
  setAct(c, "rest", 99);
  const log = run(w, 6, {}, () => c.act === "dizzy");
  assert.ok(log.all.some(eventOf("flip")));
  assert.ok(log.all.some(eventOf("caught")));
  assert.equal(c.act, "dizzy");
});

test("the bank path touches its bumper at the sphere radius", () => {
  for (const [i, bumper] of BUMPERS.entries()) {
    const touch = ROUTES[i + 1][1];
    assert.ok(Math.abs(flatDist(touch, bumper) - (0.55 + BALL_R)) < 0.06);
  }
});

test("the playable bumpers launch crooks through their raised lids", () => {
  const w = stage(0, 16, { team: ["tilt", "lamine"] });
  const a = crook(w, "shield", 0, 12), b = crook(w, "shield", 1.36, 11.9), c = crook(w, "shield", -1.36, 11.9);
  const outside = crook(w, "shield", 5.3, 12);
  for (const u of [a, b, c, outside]) setAct(u, "rest", 99);
  setAct(a, "hunt");
  a.heading = Math.PI;
  const result = run(w, 0.8, t => ({ action: t < 0.1 }), () => w.state.powers?.some(s => s.act === "bump") ?? false);
  assert.ok(result.all.some(({ e }) => e.type === "power" && e.what === "hit" && e.hits === 3));
  assert.deepEqual(new Set(w.state.powers![0].units), new Set([a.id, b.id, c.id]));
  const gap = flatDist(b.pos, c.pos);
  run(w, 0.2);
  assert.ok(c.pos[1] > 0.4);
  assert.ok(flatDist(b.pos, c.pos) > gap);
  assert.equal(outside.act, "rest");
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
