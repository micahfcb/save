import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { COCKLE_FRONT, COCKLE_LEVER, cockleBehind, cockleTarget } from "../src/sim/bosses/cockle.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { cockle as signs } from "../src/ui/bosses/cockle.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const world = { world: "sleepyfarm" } as const;
const start = (bossStage: 1 | 2 | 3 = 1) => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const said = (l: ReturnType<typeof run>, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);
const place = (w: World, p: V3) => put(active(w), p[0], p[2]);
function toward(w: World, p: V3) {
  const a = active(w);
  if (flatDist(a.pos, p) <= 0.29) return input();
  return input({ move: [0, 0.93], camera: headingOf(p[0] - a.pos[0], p[2] - a.pos[2]) });
}
function guide(w: World) {
  const b = w.state.boss!;
  if (b.act === "dizzy") return toward(w, b.pos);
  if (!["herd", "crow"].includes(b.act)) return input();
  const next = cockleTarget(b);
  return next < 0 ? input() : toward(w, cockleBehind(b, next, active(w).pos));
}

test("the introduction uses the partner to herd without giving credit to the player", () => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage: 1 } }));
  const l = run(w, 10, {}, () => w.state.phase === "boss");
  assert.ok(said(l, "herd"));
  const b = w.state.boss!;
  assert.equal(b.x.demo, 0);
  assert.equal(b.x.count, 0);
  assert.equal(b.x.actor, active(w).id);
  assert.ok(b.parts!.slice(0, 3).every((p) => p.act === "graze"));
});

test("a nearby sheep runs away from the active hero in both directions", () => {
  for (const side of [-1, 1]) {
    const w = start(), b = w.state.boss!, p = b.parts![0];
    const startZ = p.pos[2];
    place(w, [p.pos[0], 0, p.pos[2] + side * 1.83]);
    const log = run(w, 0.37);
    assert.ok(said(log, "herd"));
    assert.ok((startZ - p.pos[2]) * side > 0.46);
    assert.equal(p.act, "trot");
    assert.equal(b.x.count, 0);
    assert.equal(b.x.owner0, active(w).id);
  }
});

test("the fence blocks sheep outside the opening, while a real crossing is counted", () => {
  const w = start(), b = w.state.boss!, p = b.parts![0];
  p.pos = [3.71, 0.12, COCKLE_FRONT + 0.055];
  place(w, [3.71, 0, COCKLE_FRONT + 2]);
  run(w, 0.15);
  assert.ok(p.pos[2] >= COCKLE_FRONT);
  assert.equal(b.x.count, 0);
  assert.equal(p.act, "trot");
  run(w, 7, () => toward(w, cockleBehind(b, 0, active(w).pos)), () => p.act === "penned");
  assert.equal(p.act, "penned");
  assert.ok(p.pos[2] < COCKLE_FRONT - 1.5);
});

test("the final sheep does not count on momentum from somebody other than the active player", () => {
  const w = start(), b = w.state.boss!, p = b.parts![2];
  b.parts![0].act = b.parts![1].act = "penned";
  b.x.count = 2;
  p.pos = [0, 0.12, COCKLE_FRONT + 0.06];
  b.x.owner2 = w.state.partner!;
  b.x.touch2 = b.x.clock;
  b.x.vz2 = -4;
  run(w, 0.37);
  assert.equal(b.x.count, 2);
  assert.ok(p.pos[2] >= COCKLE_FRONT);
  place(w, [0, 0, COCKLE_FRONT + 2.85]);
  const log = run(w, 3.3, {}, () => b.act === "strut");
  assert.ok(said(log, "pen") && said(log, "strut"));
  assert.equal(b.x.owner2, active(w).id);
  assert.equal(b.x.count, 3);
});

test("the crow physically draws the wayward lamb toward the rooster", () => {
  const w = start(2), b = w.state.boss!, lamb = b.parts![b.x.wayward];
  const l = run(w, 13, {}, () => b.x.callTime > 0);
  assert.ok(said(l, "crow") && said(l, "call"));
  const before = flatDist(lamb.pos, b.pos);
  run(w, 0.52);
  assert.equal(lamb.act, "stubborn");
  assert.ok(flatDist(lamb.pos, b.pos) < before - 0.65);
  assert.equal(b.x.count, 0);
});

test("the gate hint is optional, local and given only once with a short expiry", () => {
  const w = start(2), b = w.state.boss!, lever = b.parts![7];
  step(w, input());
  assert.equal(w.boss!.hint(w)?.hint, "cockle-herd");
  place(w, COCKLE_LEVER);
  step(w, input());
  assert.equal(w.boss!.hint(w)?.hint, "cockle-gate");
  assert.deepEqual(w.boss!.hint(w)?.at, lever.pos);
  run(w, 2.55);
  assert.equal(w.boss!.hint(w)?.hint, "cockle-herd");
  place(w, [0, 0, 12.7]);
  step(w, input());
  place(w, COCKLE_LEVER);
  step(w, input());
  assert.equal(w.boss!.hint(w)?.hint, "cockle-herd");
  assert.equal(b.x.guard, 0);
});

test("swapping at the lever leaves a real partner behind to widen the moving gate", () => {
  const w = start(3), b = w.state.boss!;
  const original = b.x.gateW, g = b.parts![6], initial = g.pos[0];
  run(w, 1.18);
  assert.ok(Math.abs(g.pos[0] - initial) > 0.5);
  const old = active(w).id;
  place(w, COCKLE_LEVER);
  step(w, input());
  assert.equal(w.boss!.hint(w)?.hint, "cockle-gate");
  step(w, input({ swap: true }));
  assert.notEqual(active(w).id, old);
  assert.equal(b.x.guard, old);
  run(w, 1.4);
  assert.equal(g.act, "held");
  assert.ok(b.x.gateW > original + 1.1);
  assert.equal(b.x.count, 0);
});

test("a corner straggler walks back to grazing after a lesson without earning a pen entry", () => {
  const w = start(), b = w.state.boss!, p = b.parts![0];
  b.x.shows = 2;
  p.pos = [8.55, 0.12, 8.65];
  place(w, [0, 0, 15]);
  run(w, 2.7);
  assert.ok(p.pos[0] < 6.9);
  assert.ok(p.pos[2] > 6.2);
  assert.equal(b.x.owner0, 0);
  assert.equal(b.x.count, 0);
});

test("each checkpoint physically herds the required flock before the normal catch", () => {
  for (const from of [1, 2, 3] as const) {
    const w = start(from), b = w.state.boss!;
    const l = run(w, 94, () => guide(w), () => b.act === "dizzy");
    assert.equal(l.all.filter(({ e }) => e.type === "boss" && e.what === "strut").length, 4 - from);
    assert.equal(l.all.filter(({ e }) => e.type === "boss" && e.what === "pen").length, [12, 9, 5][from - 1]);
    assert.equal(b.act, "dizzy");
    run(w, 12, () => guide(w), () => flatDist(active(w).pos, b.pos) < 0.83);
    run(w, 0.23, { grab: true });
    assert.equal(b.act, "carried");
  }
});

test("buttons and the partner cannot herd for a player waiting away from the flock", () => {
  const w = start(), b = w.state.boss!;
  const l = run(w, 42, (t) => ({ action: t % 0.2 < 0.04, grab: t % 0.41 < 0.09 }));
  assert.equal(b.x.count, 0);
  assert.ok(!said(l, "herd"));
  assert.equal(b.act, "herd");
});

test("a wave sheep runs away from a nearby hero and jostles a real crook", () => {
  const w = stage(0, 15, world), p = w.state.idea!.parts![0], home = [...p.pos] as V3;
  const c = crook(w, "shield", home[0], home[2] - 2.7);
  setAct(c, "rest", 99);
  run(w, 1.33);
  place(w, [home[0], 0, home[2] + 1.54]);
  const l = run(w, 0.82);
  assert.ok(said(l, "herd") && said(l, "caught"));
  assert.equal(c.act, "dizzy");
  assert.equal(p.act, "spent");
  assert.ok(p.pos[2] < home[2] - 1.18);
  place(w, [0, 0, 15]);
  run(w, 5.5);
  assert.deepEqual(p.pos, home);
});

test("the hero power releases a real charging flock that stuns crooks", () => {
  const w = stage(0, 13, { ...world, team: ["cockle", "lamine", "sprinkle"], joined: ["cockle"] });
  const c = crook(w, "shield", 0, 9.2), extra = crook(w, "shield", 1.75, 7.95);
  for (const u of [c, extra]) setAct(u, "rest", 99);
  run(w, 0.05);
  assert.equal(w.state.button, "power");
  run(w, 0.12, { action: true });
  const shots = w.state.powers!;
  assert.equal(shots.length, 3);
  assert.ok(shots.every((s) => s.act === "charge"));
  assert.ok(new Set(shots.map((s) => s.heading)).size >= 2);
  run(w, 0.82);
  assert.equal(c.act, "dizzy");
  assert.equal(extra.act, "dizzy");
  assert.deepEqual(w.state.powers, []);
});

test("the cockle signs each use at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
