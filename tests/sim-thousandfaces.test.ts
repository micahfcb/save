import assert from "node:assert/strict";
import { test } from "node:test";
import type { LevelSetup } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { usePower } from "../src/sim/powers/index.ts";
import { active, partnerOf, setAct, type World } from "../src/sim/world.ts";
import { CAPE_LANDS, CAPE_RETURNS, MASK_COSTUMES } from "../src/worlds/dressup.ts";
import { crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3, more: Partial<LevelSetup> = {}) =>
  createWorld(setup({ world: "dressup", pals: 5, from: { wave: 3, bossStage }, ...more }));
const boss = (w: World) => w.state.boss!;
const prop = (w: World, i: number) => boss(w).parts![i];
const events = (log: Log) => log.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);

function start(n: 1 | 2 | 3, more: Partial<LevelSetup> = {}): World {
  const w = make(n, more);
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function waitFor(w: World, act: string, seconds = 8): Log {
  const log = run(w, seconds, {}, () => boss(w).act === act);
  assert.equal(boss(w).act, act);
  return log;
}
function wear(w: World, i: number): void {
  const p = prop(w, i).pos;
  put(active(w), p[0], p[2]);
  step(w, input({ move: [0.7, 0] }));
}
function readyTickle(w: World): void {
  run(w, 8, {}, () => w.state.target === -1);
  assert.equal(w.state.target, -1);
  assert.equal(w.state.hint, "mask-tickle");
}
function tickle(w: World): void {
  readyTickle(w);
  step(w, input({ action: true }));
  assert.equal(boss(w).act, "laugh");
  assert.ok(w.state.events.some((e) => e.type === "boss" && e.what === "tickle"));
}

test("the intro shows the actual partner trying a wrong hat and then getting a hug, without credit", () => {
  const w = make(1), barks: string[] = [];
  let taught = 0, time = 0;
  for (let frame = 0; frame < 900 && w.state.phase !== "boss"; frame++) {
    step(w, input());
    if (w.state.phase !== "bossIntro") continue;
    time += 1 / 60;
    const b = boss(w);
    assert.equal(b.stage, 1);
    assert.deepEqual(w.state.warnings, []);
    if (b.x.demo) {
      taught++;
      assert.equal(b.x.actor, partnerOf(w)?.id);
    }
    barks.push(...w.state.events.flatMap((e) => e.type === "boss" ? [e.what] : []));
  }
  assert.ok(taught > 0);
  assert.ok(time < 6.1);
  for (const e of ["wrong", "match", "hug", "tickle"]) assert.ok(barks.includes(e), barks.join(", "));
  assert.equal(w.state.phase, "boss");
  assert.equal(boss(w).x.actor, active(w).id);
  assert.equal(boss(w).x.wear0, 0);
  assert.equal(boss(w).stage, 1);
});

test("wrong clothing never opens the hug, and matching takes a real step", () => {
  const w = start(1);
  waitFor(w, "wait");
  const b = boss(w);
  assert.equal(b.x.want0, 1);
  assert.equal(b.x.want1, 0);
  assert.equal(w.state.hint, "mask-hat");
  wear(w, 1);
  assert.equal(b.x.wear0, 2);
  assert.equal(prop(w, 1).act, "wrong");
  assert.equal(b.act, "wait");
  assert.ok(w.state.events.some((e) => e.type === "boss" && e.what === "wrong"));
  put(active(w), prop(w, 0).pos[0], prop(w, 0).pos[2]);
  run(w, 2, { action: true });
  assert.equal(b.x.wear0, 2);
  assert.equal(b.act, "wait");
  wear(w, 0);
  assert.equal(b.x.wear0, 1);
  assert.equal(prop(w, 1).act, "ready");
  assert.equal(b.act, "hug");
  assert.equal(w.state.target, null);
});

test("Mask waits within tickling reach, and the same action works for a bomb hero", () => {
  const w = start(1, { team: ["sprinkle", "lamine"] });
  waitFor(w, "wait");
  wear(w, 0);
  assert.equal(boss(w).act, "hug");
  assert.equal(w.state.target, null);
  run(w, 22);
  assert.equal(boss(w).act, "hug");
  assert.equal(prop(w, 0).act, "matched");
  assert.equal(w.state.target, -1);
  tickle(w);
  assert.deepEqual(w.state.bombs, []);
});

test("holding a direction and repeatedly pressing attack cannot spend a tickle", () => {
  const w = start(1), b = boss(w);
  waitFor(w, "wait");
  wear(w, 0);
  readyTickle(w);
  const a = active(w);
  const l = run(w, 3, (t) => {
    put(a, b.pos[0], b.pos[2] + 1.55);
    return { move: [1, 0], action: t % 0.25 < 0.08 };
  });
  assert.equal(b.act, "hug");
  assert.equal(b.stage, 1);
  assert.ok(!events(l).includes("tickle"));
  step(w, input({ move: [1, 0] }));
  step(w, input({ move: [1, 0], action: true }));
  assert.equal(b.act, "hug");
  run(w, 0.1, {}, () => b.act === "laugh");
  assert.equal(b.act, "laugh");
});

test("three deliberate matches take the normal catch path and keep earlier costume pieces", () => {
  const w = start(1), b = boss(w);
  waitFor(w, "wait");
  wear(w, 0);
  tickle(w);
  waitFor(w, "wait");
  assert.equal(b.stage, 2);
  assert.equal(b.x.wear0, 1);
  assert.equal(prop(w, 0).act, "matched");
  assert.equal(b.x.wear1, 0);
  wear(w, 3);
  tickle(w);
  waitFor(w, "wait");
  assert.equal(b.stage, 3);
  assert.deepEqual([b.x.wear0, b.x.wear1, b.x.wear2], [1, 2, 0]);
  assert.equal(prop(w, 3).act, "matched");
  wear(w, 5);
  tickle(w);
  waitFor(w, "dizzy");
  assert.equal(prop(w, 5).act, "matched");
  assert.equal(w.state.phase, "boss");
  put(active(w), b.pos[0], b.pos[2] + 0.7);
  run(w, 0.8, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("the cape lifts, travels and lands in the same position the sign points to", () => {
  const w = start(2), b = boss(w);
  assert.deepEqual(prop(w, 3).pos, MASK_COSTUMES[3]);
  waitFor(w, "gust");
  run(w, 0.35);
  assert.ok(prop(w, 3).pos[1] > 0.5);
  assert.notEqual(prop(w, 3).pos[0], MASK_COSTUMES[3][0]);
  waitFor(w, "wait");
  assert.ok(Math.abs(prop(w, 3).pos[1]) < 1e-8);
  assert.deepEqual([prop(w, 3).pos[0], prop(w, 3).pos[2]], [CAPE_LANDS[0], CAPE_LANDS[2]]);
  assert.equal(b.x.wear1, 0);
  assert.equal(w.state.hint, "mask-cape");
  assert.deepEqual(w.state.hintAt, prop(w, 3).pos);
  const mate = partnerOf(w)!;
  put(mate, CAPE_LANDS[0], CAPE_LANDS[2]);
  assert.ok(events(waitFor(w, "gust")).includes("fetch"));
  waitFor(w, "wait");
  assert.deepEqual([prop(w, 3).pos[0], prop(w, 3).pos[2]], [CAPE_RETURNS[0], CAPE_RETURNS[2]]);
  assert.equal(b.x.wear1, 0);
});

test("switching heroes after a match preserves old rounds and requires the new wearer to choose", () => {
  const w = start(3), b = boss(w);
  waitFor(w, "wait");
  wear(w, 5);
  readyTickle(w);
  const next = partnerOf(w)!;
  step(w, input({ pick: next.id, action: true }));
  assert.equal(active(w).id, next.id);
  assert.equal(b.x.actor, next.id);
  assert.equal(b.act, "wait");
  assert.deepEqual([b.x.wear0, b.x.wear1, b.x.wear2], [1, 2, 0]);
  assert.equal(prop(w, 5).act, "ready");
  assert.equal(w.state.target, null);
});

test("a live lesson cannot spend a round or wear the answer for the player", () => {
  const w = start(3), b = boss(w);
  waitFor(w, "wait");
  b.x.due = 0;
  run(w, 0.5, { move: [0.6, 0] }, () => b.x.teach === 1);
  assert.equal(b.x.teach, 1);
  assert.equal(b.x.actor, partnerOf(w)?.id);
  waitFor(w, "laugh");
  assert.equal(b.x.wear2, 2);
  waitFor(w, "wait");
  assert.equal(b.x.teach, 0);
  assert.equal(b.x.wear2, 0);
  assert.equal(b.stage, 3);
  assert.equal(w.state.phase, "boss");
  assert.equal(b.x.actor, active(w).id);
});

test("the live teacher makes way when the player reaches a costume", () => {
  const w = start(1), b = boss(w);
  waitFor(w, "wait");
  b.x.due = 0;
  run(w, 0.5, { move: [0.6, 0] }, () => b.x.teach === 1);
  assert.equal(b.x.teach, 1);
  wear(w, 0);
  assert.equal(b.x.teach, 0);
  assert.equal(b.x.actor, active(w).id);
  assert.equal(b.x.wear0, 1);
  assert.equal(b.act, "hug");
  assert.equal(b.stage, 1);
});

test("costume spots in a wave dazzle one crook and become available again", () => {
  const w = stage(0, 10, { world: "dressup" });
  const spot = w.state.idea!.parts![0];
  assert.ok(["hat", "cape", "specs"].includes(spot.id));
  const c = crook(w, "sneak", spot.pos[0], spot.pos[2]);
  run(w, 0.5);
  assert.equal(spot.act, "ready");
  const l = run(w, 2, () => {
    put(c, spot.pos[0], spot.pos[2]);
    return {};
  }, () => spot.act === "used");
  assert.ok(events(l).includes("caught"));
  assert.equal(c.act, "dizzy");
  assert.equal(spot.act, "used");
  put(c, 15, 10);
  setAct(c, "dizzy", 20);
  run(w, spot.dur + 0.1);
  assert.equal(spot.act, "ready");
});

test("the hero's floating mask moves crooks away while the other hero can take them", () => {
  const w = stage(0, 7, { world: "dressup", team: ["thousandfaces", "sprinkle"] });
  const a = active(w);
  const one = crook(w, "shield", 0, 2), two = crook(w, "sneak", 2, 1.7), far = crook(w, "sneak", 11, 2);
  const pressed = run(w, 0.48, (t) => ({ action: t < 0.1 }), () => w.state.powers?.[0]?.act === "lure");
  const s = w.state.powers![0];
  assert.ok(pressed.all.some(({ e }) => e.type === "power" && e.what === "start"));
  assert.equal(s.act, "lure");
  assert.ok(s.pos[2] < one.pos[2]);
  const z = s.pos[2], from = one.pos[2];
  const attracted = run(w, 0.45);
  assert.equal(s.pos[2], z);
  assert.equal(s.pos[1], 0.85);
  assert.ok(s.units?.includes(one.id));
  assert.ok(s.units?.includes(two.id));
  assert.equal(far.act === "stuck", false);
  assert.ok(one.act === "stuck" || one.act === "dizzy");
  assert.ok(one.pos[2] < from - 0.25);
  assert.ok(attracted.all.some(({ e }) => e.type === "power" && e.what === "hit"));
  assert.ok(s.units!.length <= 3);
  const next = partnerOf(w)!;
  put(next, one.pos[0], one.pos[2] + 0.7);
  step(w, input({ pick: next.id, grab: true }));
  run(w, 0.28, { grab: true }, () => next.carries === one.id);
  assert.notEqual(active(w).id, a.id);
  assert.ok(next.carries === one.id || next.carries === two.id);
  run(w, 1.2);
  assert.deepEqual(w.state.powers, []);
});


test("the mask cannot lure a crook through a solid theatre prop", () => {
  const w = stage(12.8, -8.2, { world: "dressup", team: ["thousandfaces", "sprinkle"] });
  const a = active(w), near = crook(w, "sneak", 12.8, -7), behind = crook(w, "sneak", 12.8, -2.35);
  w.state.target = near.id;
  w.shot.heading = Math.PI;
  usePower(w, a);
  run(w, 0.92, () => {
    put(near, 12.8, -7);
    put(behind, 12.8, -2.35);
    return {};
  });
  const s = w.state.powers![0];
  assert.equal(s.act, "lure");
  assert.ok(s.units?.includes(near.id));
  assert.ok(!s.units?.includes(behind.id));
  assert.notEqual(behind.act, "stuck");
  assert.notEqual(behind.act, "dizzy");
});
