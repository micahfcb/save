import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { yeti as signs } from "../src/ui/bosses/yeti.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const world = { world: "icerink" } as const;
const start = (bossStage: 1 | 2 | 3 = 1, more: Parameters<typeof setup>[0] = {}) => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage }, ...more }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const told = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);
const toward = (w: World, p: V3, tolerance = 0.18) => {
  const u = active(w);
  if (flatDist(u.pos, p) < tolerance) return input();
  return input({ move: [0, 1], camera: headingOf(p[0] - u.pos[0], p[2] - u.pos[2]) });
};
const follow = (w: World, tolerance?: number) => {
  const p = w.boss!.hint(w)?.at;
  return p ? toward(w, p, tolerance) : input();
};

test("the partner demonstrates a real slide and skate with no route credit", () => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 10, {}, () => w.state.phase === "boss");
  assert.ok(told(log, "slide") && told(log, "park") && told(log, "crash"));
  assert.equal(w.state.warnings.length, 0);
  const b = w.state.boss!;
  assert.equal(b.stage, 1);
  assert.equal(b.x.demo, 0);
  assert.equal(b.parts![0].act, "ready");
  assert.deepEqual(b.parts![0].pos, [0, 0, 5]);
  assert.equal(b.parts![3].act, "open");
});

test("one step against the first cube starts a continuous slide that ends against the stopper", () => {
  const w = start(), b = w.state.boss!, p = b.parts![0], stop = b.parts![1];
  put(active(w), p.pos[0] + 0.58, p.pos[2] + 1.5);
  step(w, input({ move: [0, 0.65] }));
  assert.equal(p.act, "slide");
  const from = p.pos[2];
  run(w, 0.24);
  assert.ok(p.pos[2] < from - 1);
  run(w, 0.58);
  assert.equal(p.act, "parked");
  assert.equal(flatDist(p.pos, stop.pos), 2);
  assert.equal(b.parts![3].act, "wall");
  const log = run(w, 2, {}, () => b.act === "crash");
  assert.ok(told(log, "skate") && told(log, "crash"));
  assert.ok(Math.abs(flatDist(p.pos, b.pos) - 1.72) < 0.01);
});

test("a missing stopper makes the primary cube overshoot and visibly return", () => {
  const w = start(2), b = w.state.boss!, p = b.parts![0];
  put(active(w), p.pos[0], p.pos[2] + 1.5);
  step(w, input({ move: [0, 1] }));
  const log = run(w, 3.6, {}, () => p.act === "ready");
  assert.ok(told(log, "miss") && told(log, "reset"));
  assert.ok(!told(log, "crash"));
  assert.equal(p.act, "ready");
  assert.deepEqual(p.pos, [0, 0, 5]);
  assert.equal(b.stage, 2);
  assert.equal(b.parts![1].act, "ready");
});

test("a wrong-way slide preserves a correctly parked stopper", () => {
  const w = start(3), b = w.state.boss!, p = b.parts![0], stop = b.parts![1], bank = b.parts![2];
  run(w, 20, () => follow(w), () => stop.act === "parked");
  assert.equal(stop.act, "parked");
  assert.deepEqual(stop.pos, [3.2, 0, -2]);
  assert.equal(flatDist(stop.pos, bank.pos), 2);
  put(active(w), p.pos[0], p.pos[2] - 1.7);
  step(w, input({ move: [0, 1], camera: Math.PI }));
  assert.equal(p.act, "slide");
  const log = run(w, 3.6, {}, () => p.act === "ready");
  assert.ok(told(log, "miss") && told(log, "reset"));
  assert.deepEqual(stop.pos, [3.2, 0, -2]);
  assert.equal(stop.act, "parked");
  assert.equal(b.stage, 3);
  put(active(w), p.pos[0] - 2, p.pos[2] + 0.28);
  run(w, 20, () => follow(w, 0.39), () => b.act === "dizzy");
  assert.equal(b.act, "dizzy");
});

test("a player can finish from any stage and use ordinary grab after the last crash", () => {
  for (const from of [1, 2, 3] as const) {
    const w = start(from), b = w.state.boss!;
    const log = run(w, 47, () => follow(w), () => b.act === "dizzy");
    assert.equal(log.all.filter(({ e }) => e.type === "boss" && e.what === "crash").length, 4 - from);
    assert.equal(b.stage, 3);
    assert.equal(b.act, "dizzy");
    run(w, 8);
    assert.equal(b.act, "dizzy");
    run(w, 8, () => follow(w), () => flatDist(b.pos, active(w).pos) < 0.85);
    run(w, 0.18, { grab: true });
    assert.equal(b.act, "carried");
  }
});

test("a partner at a cube and button presses cannot push it without the player's stick", () => {
  const w = start(1), b = w.state.boss!, p = b.parts![0], mate = w.byId.get(w.state.partner!)!;
  put(mate, 0, 6.3);
  put(active(w), 0, 6.34);
  run(w, 4, (t) => ({ action: t % 0.2 < 0.06, grab: t % 0.5 < 0.08 }));
  assert.equal(p.act, "ready");
  assert.equal(b.parts![3].act, "open");
  assert.equal(b.stage, 1);
});

test("a small wave cube only slides when pushed, sweeps its path and resets", () => {
  const w = stage(0, 15, world), cube = w.state.idea!.parts![0];
  const [x, y, z] = cube.pos;
  const c = crook(w, "shield", x + 3.5, z);
  setAct(c, "rest", 99);
  run(w, 1.3);
  assert.equal(cube.act, "ready");
  assert.equal(c.act, "rest");
  put(active(w), x - 1.2, z);
  const log = run(w, 1, (t) => t < 0.1 ? { move: [0, 1], camera: Math.PI / 2 } : {});
  assert.ok(told(log, "slide") && told(log, "caught"));
  assert.equal(cube.act, "used");
  assert.ok(cube.pos[0] > x + 3.5);
  assert.equal(c.act, "dizzy");
  put(active(w), 0, 15);
  run(w, 5);
  assert.equal(cube.act, "ready");
  assert.deepEqual(cube.pos, [x, y, z]);
});

test("the power snowball gets wider as it moves and sweeps an off-line crook", () => {
  const w = stage(0, 12, { ...world, team: ["yeti", "lamine", "sprinkle"], joined: ["yeti"] });
  const c = crook(w, "shield", 0, 8);
  const side = crook(w, "shield", 1.48, 5.5);
  for (const u of [c, side]) setAct(u, "rest", 99);
  run(w, 0.05);
  assert.equal(w.state.button, "power");
  step(w, input({ action: true }));
  const snow = w.state.powers![0], first = snow.r;
  assert.equal(snow.act, "roll");
  assert.equal(snow.pos[1], first);
  assert.ok(first < 0.6);
  run(w, 0.56);
  assert.ok(snow.r > 1.2);
  assert.equal(snow.pos[1], snow.r);
  assert.equal(c.act, "dizzy");
  assert.equal(side.act, "dizzy");
  run(w, 0.5);
  assert.deepEqual(w.state.powers, []);
});

test("every Carl sign has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
