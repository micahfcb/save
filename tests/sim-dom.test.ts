import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { DOM_FALL, domSweep } from "../src/sim/bosses/dom.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { dom as power } from "../src/sim/powers/dom.ts";
import { active, flatDist, setAct, type World } from "../src/sim/world.ts";
import { dom as signs } from "../src/ui/bosses/dom.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const boss = (w: World) => w.state.boss!;
const parts = (w: World, id: string) => boss(w).parts!.filter(p => p.id === id);
const piece = (w: World, id: string) => parts(w, id)[0];
function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ world: "dominotown", pals: 5, from: { wave: 3, bossStage }, losses }));
  run(w, 13, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function pressAt(w: World, p: V3, grab = false): void {
  put(active(w), p[0] + .18, p[2] + .17);
  step(w, input());
  step(w, input(grab ? { grab: true } : { action: true }));
  step(w, input());
}
function fill(w: World, n = boss(w).x.need): void {
  for (let i = 0; i < n; i++) {
    const spare = parts(w, "spare").find(p => p.act === "rest")!;
    // The nearest spare does not have to belong to the hole selected next.
    pressAt(w, spare.pos, true);
    assert.equal(spare.act, "held");
    const gap = parts(w, "gap").filter(p => p.act === "empty").at(-1)!;
    pressAt(w, gap.pos, true);
    assert.equal(gap.act, "off");
    assert.equal(spare.act, "off");
  }
}
const started = (w: World) => pressAt(w, piece(w, "start").pos);
function pivot(w: World): void {
  pressAt(w, piece(w, "pivot").pos);
}
function reachBow(w: World): void {
  run(w, 7, {}, () => boss(w).act === "bow");
  assert.equal(boss(w).act, "bow");
}

test("the short lesson shows a held tile, fills it, tumbles the line and awards no stage", () => {
  const w = createWorld(setup({ world: "dominotown", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 10, {}, () => w.state.phase === "boss");
  const demo = log.all.filter(x => x.e.type === "boss").map(x => x.e.type === "boss" ? x.e.what : "");
  for (const what of ["take", "place", "start", "topple", "bow"]) assert.ok(demo.includes(what), demo.join(","));
  assert.equal(boss(w).stage, 1);
  assert.equal(boss(w).x.placed, 0);
  assert.equal(boss(w).x.strikes, 0);
  assert.equal(boss(w).x.demo, 0);
  assert.equal(parts(w, "gap").filter(p => p.act === "empty").length, 2);
  assert.equal(w.state.warnings.length, 0);
});

test("physical contact starts the neighbor, and a remote or held grab does not place a domino", () => {
  const w = start(1), b = boss(w), spare = piece(w, "spare"), gap = piece(w, "gap");
  step(w, input({ grab: true }));
  assert.equal(b.x.held, 0);
  step(w, input());
  put(active(w), spare.pos[0], spare.pos[2]);
  step(w, input({ grab: true }));
  put(active(w), gap.pos[0], gap.pos[2]);
  run(w, .3, { grab: true });
  assert.equal(b.x.placed, 0);
  pressAt(w, gap.pos, true);
  assert.equal(b.x.placed, 1);
  started(w);
  const head = piece(w, "start"), next = b.parts![1], d = flatDist(head.pos, next.pos);
  for (let i = 0; i < 24; i++) {
    if (domSweep(head.t) + .185 < d - .09) assert.equal(next.act, "up");
    step(w, input());
    if (next.act === "fall") {
      assert.ok(domSweep(head.t) + .185 >= d - .001);
      assert.ok(head.t < DOM_FALL);
      return;
    }
  }
  assert.fail("The adjacent tile never received the collision");
});

test("a missing tile stops the fall, and recovery stands only the broken tail while keeping inserts", () => {
  const w = start(1), b = boss(w);
  const spare = piece(w, "spare"), gap = piece(w, "gap");
  pressAt(w, spare.pos, true);
  pressAt(w, gap.pos, true);
  started(w);
  run(w, 5, {}, () => b.act === "miss");
  assert.equal(b.act, "miss");
  assert.equal(b.x.current, 6);
  assert.equal(b.x.placed, 1);
  run(w, 1);
  assert.equal(b.x.start, 4);
  assert.ok(b.parts!.slice(0, 4).every(p => p.act === "down"));
  assert.ok(b.parts!.slice(4, 7).every(p => p.act === "up"));
  assert.equal(gap.act, "off");
  fill(w, 1);
  started(w);
  reachBow(w);
});

test("the turntable needs a live action and a miss unlocks a forgiving retry", () => {
  const w = start(2, 3), b = boss(w), table = piece(w, "pivot");
  fill(w);
  pivot(w);
  assert.equal(table.act, "locked");
  started(w);
  run(w, 5, {}, () => b.act === "miss");
  assert.equal(b.act, "miss");
  assert.equal(b.x.current, 7);
  run(w, 1);
  assert.equal(b.x.placed, 3);
  assert.equal(table.act, "ready");
  pivot(w);
  run(w, .34);
  assert.equal(table.act, "set");
  assert.ok(Math.abs(table.heading - Math.PI / 2) < .01);
  started(w);
  reachBow(w);
});

test("a player can run from the first tile to the turntable before the falling tile reaches it", () => {
  const w = start(2), b = boss(w), table = piece(w, "pivot"), head = piece(w, "start");
  const target = -2 - b.parts!.indexOf(table);
  fill(w);
  put(active(w), head.pos[0], head.pos[2] + 1.45);
  step(w, input());
  step(w, input({ move: [0, .88], action: true }));
  let seen = 0;
  run(w, 3, () => {
    if (w.state.target === target) seen++;
    return { move: [0, .88], action: seen === 14 };
  }, () => table.act === "set");
  assert.equal(table.act, "set");
  assert.equal(b.x.attempts, 0);
  reachBow(w);
});

test("the crook blocks the physical route until kicked aside, then the curved chain reaches Dom", () => {
  const w = start(3, 2), b = boss(w), guard = w.byId.get(b.x.guard)!;
  fill(w);
  started(w);
  pivot(w);
  run(w, 6, {}, () => b.act === "miss");
  assert.equal(b.act, "miss");
  assert.equal(b.x.turn, 1);
  assert.ok(b.x.current >= 14);
  assert.equal(b.x.cleared, 0);
  run(w, 1);
  const old = [...guard.pos] as V3;
  pressAt(w, guard.pos);
  run(w, .44);
  assert.ok(flatDist(old, guard.pos) > 2.3);
  started(w);
  reachBow(w);
  run(w, 2);
  assert.equal(b.act, "dizzy");
  assert.equal(b.x.strikes, 3);
  assert.ok(!w.byId.has(guard.id));
});

test("parked and repeatedly pressed buttons never complete a live stage without replaced tiles", () => {
  const w = start(1, 2), b = boss(w);
  const head = piece(w, "start");
  put(active(w), head.pos[0], head.pos[2] + .3);
  run(w, 32, t => ({ action: Math.round(t * 60) % 36 < 3, grab: Math.round(t * 60) % 48 < 5 }));
  assert.equal(b.x.placed, 0);
  assert.equal(b.x.strikes, 0);
  assert.equal(b.stage, 1);
  assert.ok(b.x.attempts > 0);
});

test("a wave chain physically reaches a crook only after a hero starts its nearby row", () => {
  const w = stage(0, 14, { world: "dominotown" }), head = w.state.idea!.parts!.find(p => p.id === "start")!;
  const c = crook(w, "sneak", head.pos[0], head.pos[2] - 2.54);
  setAct(c, "rest", 20);
  run(w, 2);
  assert.notEqual(c.act, "dizzy");
  assert.equal(head.act, "up");
  put(c, head.pos[0], head.pos[2] - 2.54);
  put(active(w), head.pos[0] + .15, head.pos[2]);
  const log = run(w, .8);
  assert.ok(log.all.some(x => x.e.type === "boss" && x.e.what === "caught"));
  assert.equal(c.act, "dizzy");
});

test("the power falls along its facing and caps the row at a wall", () => {
  const w = stage(0, 6, { world: "dominotown" }), a = active(w);
  const c = crook(w, "shield", 0, 1);
  const other = crook(w, "sneak", 3, 1);
  setAct(c, "rest", 20);
  setAct(other, "rest", 20);
  w.state.powers = [];
  const use = { by: a.id, kind: "dom" as const, hits: 0, shots: 0 };
  power.start(w, a, use, c);
  assert.equal(use.shots, 8);
  run(w, .82);
  assert.equal(c.act, "dizzy");
  assert.notEqual(other.act, "dizzy");
  assert.equal(use.hits, 1);
  // Shoot from ten metres toward a solid corner and an actor behind it.
  const wall = w.spec.solids.find(p => p.id === "drum-2")!;
  put(a, wall.pos[0], wall.pos[2] + 3.5);
  a.heading = 0;
  const behind = crook(w, "sneak", wall.pos[0], wall.pos[2] - 2.6);
  setAct(behind, "rest", 20);
  const second = { by: a.id, kind: "dom" as const, hits: 0, shots: 0 };
  power.start(w, a, second, behind);
  assert.ok(second.shots < 4);
  assert.ok(w.state.powers.every(p => p.pos[2] >= wall.pos[2]));
  run(w, 1.2);
  assert.notEqual(behind.act, "dizzy");
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
