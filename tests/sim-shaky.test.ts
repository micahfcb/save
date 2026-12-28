import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { SHAKY_CUSTOMERS, SHAKY_TREATS, shakyLocal } from "../src/sim/bosses/shaky.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { shaky as signs } from "../src/ui/bosses/shaky.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const world = { world: "shakebar" } as const;
const start = (bossStage: 1 | 2 | 3 = 1) => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const told = (l: ReturnType<typeof run>, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);
function toward(w: World, p: V3) {
  const u = active(w);
  if (flatDist(u.pos, p) <= 0.27) return input();
  return input({ move: [0, 0.9], camera: headingOf(p[0] - u.pos[0], p[2] - u.pos[2]) });
}
function follow(w: World) {
  const hint = w.boss!.hint(w);
  return hint?.at ? toward(w, hint.at) : input();
}
const place = (w: World, p: V3) => put(active(w), p[0], p[2]);

test("the introduction demonstrates pickup, serving and seating without keeping any progress", () => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage: 1 } }));
  const l = run(w, 10, {}, () => w.state.phase === "boss");
  for (const what of ["pickup", "serve", "board", "seat"]) assert.ok(told(l, what), what);
  const b = w.state.boss!;
  assert.equal(b.stage, 1);
  assert.equal(b.x.demo, 0);
  assert.equal(b.x.count, 0);
  assert.equal(b.x.carry, -1);
  assert.equal(b.parts![4].act, "wait");
  assert.equal(b.parts![12].act, "locked");
});

test("serving requires the matching order and the active player's visit", () => {
  const w = start(), b = w.state.boss!;
  place(w, SHAKY_TREATS[0]);
  assert.ok(told(run(w, 0.08), "pickup"));
  assert.equal(b.x.carry, 0);
  assert.equal(b.parts![0].act, "carrying");
  place(w, SHAKY_CUSTOMERS[1]);
  assert.ok(!told(run(w, 0.24), "serve"));
  assert.equal(b.parts![5].act, "wait");
  place(w, SHAKY_CUSTOMERS[0]);
  assert.ok(told(run(w, 0.1), "serve"));
  assert.equal(b.parts![4].act, "follow");
  assert.equal(b.x.carry, -1);
  assert.equal(b.x.count, 0);
});

test("a customer needs to follow the player onto the tray before a seat counts", () => {
  const w = start(), b = w.state.boss!, c = b.parts![4], seat = b.parts![8];
  place(w, SHAKY_TREATS[0]);
  step(w, input());
  place(w, SHAKY_CUSTOMERS[0]);
  step(w, input());
  const home = [...c.pos] as V3;
  const tray = shakyLocal(b.x.angle, 5.48, 0, 0);
  const walking = run(w, 1, () => toward(w, tray));
  assert.ok(!told(walking, "seat"));
  assert.ok(flatDist(c.pos, home) > 2);
  assert.equal(b.x.count, 0);
  const seating = run(w, 6, () => toward(w, tray), () => b.x.count === 1);
  assert.ok(told(seating, "board") && told(seating, "seat"));
  assert.equal(c.act, "seated");
  assert.equal(seat.act, "filled");
  assert.ok(flatDist(c.pos, seat.pos) < 0.06);
  assert.equal(b.parts![12].act, "locked");
});

test("later acts turn the seesaw and bring dizzy crooks into the dinner queue", () => {
  const first = start(1).state.boss!, second = start(2).state.boss!, third = start(3).state.boss!;
  assert.deepEqual([first.x.need, second.x.need, third.x.need], [2, 3, 4]);
  assert.ok(second.x.angle > first.x.angle && first.x.angle > third.x.angle);
  assert.equal(second.parts![6].act, "groggy");
  assert.equal(third.parts![5].act, "groggy");
  assert.equal(third.parts![7].act, "groggy");
  assert.equal(first.parts![6].act, "off");
  assert.equal(third.parts![11].act, "open");
});

test("waiting in the spring spot while the last passenger sits requires a fresh hop", () => {
  const w = start(), b = w.state.boss!, p = b.parts![12];
  const boardingLast = () => b.x.count === 1 && b.parts!.slice(4, 6).some((c) => c.act === "boarding");
  run(w, 25, () => follow(w), boardingLast);
  assert.ok(boardingLast());
  place(w, p.pos);
  run(w, 3);
  assert.equal(b.act, "poised");
  assert.equal(b.x.count, 2);
  assert.equal(b.x.onHop, 1);
  assert.equal(p.act, "ready");
  const out = shakyLocal(b.x.angle, 6.45, 2.12, 0);
  run(w, 2, () => toward(w, out), () => !b.x.onHop);
  assert.equal(b.x.onHop, 0);
  const go = run(w, 2, () => toward(w, p.pos), () => b.act === "launch");
  assert.ok(told(go, "hop") && told(go, "launch"));
  assert.equal(active(w).act, "bounce");
  run(w, 0.55);
  assert.ok(b.pos[1] > 5);
  assert.ok(b.x.tilt > 0.06 && b.x.tilt <= Math.asin(0.51 / 7.3));
  assert.ok(b.parts!.slice(8, 12).every((s) => s.pos[1] >= 0));
});

test("standing around or hammering buttons cannot carry or seat an order", () => {
  const w = start(3), b = w.state.boss!;
  const mate = w.byId.get(w.state.partner!)!;
  put(mate, SHAKY_TREATS[2][0], SHAKY_TREATS[2][2]);
  const l = run(w, 30, (t) => ({ action: t % 0.22 < 0.05, grab: t % 0.4 < 0.08 }));
  assert.ok(!told(l, "pickup") && !told(l, "seat"));
  assert.equal(b.x.count, 0);
  assert.equal(b.x.carry, -1);
});

test("each checkpoint plays the arcs and saves the standard catch for the last landing", () => {
  for (const from of [1, 2, 3] as const) {
    const w = start(from), b = w.state.boss!;
    const l = run(w, 65, () => follow(w), () => b.act === "dizzy");
    assert.equal(l.all.filter(({ e }) => e.type === "boss" && e.what === "launch").length, 4 - from);
    assert.equal(b.act, "dizzy");
    run(w, 12, () => follow(w), () => flatDist(active(w).pos, b.pos) < 0.86);
    run(w, 0.22, { grab: true });
    assert.equal(b.act, "carried");
  }
});

test("swapping heroes returns the held drink without losing seated customers", () => {
  const w = start(), b = w.state.boss!;
  run(w, 23, () => follow(w), () => b.x.count === 1);
  assert.equal(b.x.count, 1);
  run(w, 8, () => follow(w), () => b.x.carry >= 0);
  const i = b.x.carry, old = active(w).id;
  assert.ok(i >= 0);
  step(w, input({ swap: true }));
  assert.notEqual(active(w).id, old);
  assert.equal(b.x.carry, -1);
  assert.equal(b.parts![i].act, "ready");
  assert.equal(b.x.count, 1);
});

test("a wave order is picked up at a stop and spills on a crook who reaches it", () => {
  const w = stage(0, 15, world), p = w.state.idea!.parts![0], home = [...p.pos] as V3;
  const c = crook(w, "shield", home[0], home[2] - 2.9);
  setAct(c, "rest", 99);
  run(w, 1.35);
  place(w, home);
  const l = run(w, 0.13);
  assert.ok(told(l, "pickup"));
  assert.equal(p.act, "carried");
  const spill = run(w, 1.4, () => toward(w, c.pos), () => p.act === "used");
  assert.ok(told(spill, "spill") && told(spill, "caught"));
  assert.equal(c.act, "dizzy");
  place(w, [0, 0, 15]);
  run(w, 5.5);
  assert.equal(p.act, "ready");
  assert.deepEqual(p.pos, home);
});

test("cream visibly pushes a hit crook away before the spray fades", () => {
  const w = stage(0, 13, { ...world, team: ["shaky", "lamine", "sprinkle"], joined: ["shaky"] });
  const c = crook(w, "shield", 0, 9);
  setAct(c, "rest", 99);
  run(w, 0.05);
  assert.equal(w.state.button, "power");
  run(w, 0.12, { action: true });
  const shot = w.state.powers![0];
  assert.equal(shot.act, "spray");
  assert.ok(shot.r > 0.46);
  const from = c.pos[2];
  run(w, 0.62);
  assert.equal(c.act, "dizzy");
  assert.ok(c.pos[2] < from - 0.65);
  assert.equal(shot.act, "drip");
  run(w, 0.36);
  assert.deepEqual(w.state.powers, []);
});

test("Shaky's signs each have at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
