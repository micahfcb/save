import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { PIZZA_CENTER, PIZZA_RADIUS } from "../src/sim/bosses/pepperoni.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { dirX, dirZ, headingOf } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { pepperoni as signs } from "../src/ui/bosses/pepperoni.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const world = { world: "pizzakitchen" } as const;
const start = (bossStage: 1 | 2 | 3 = 1) => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const tell = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);
const toward = (w: World, pos: V3) => {
  const a = active(w);
  return flatDist(a.pos, pos) > 0.25
    ? input({ camera: headingOf(pos[0] - a.pos[0], pos[2] - a.pos[2]), move: [0, 1] })
    : input();
};
const aim = (w: World) => {
  const point = w.boss!.hint(w)?.at;
  return point ? toward(w, point) : input();
};
const moveTo = (w: World, x: number, z: number) => put(active(w), x, z);
const findWheel = (w: World) => {
  const b = w.state.boss!;
  run(w, 18, () => aim(w), () => b.act === "cut");
  assert.equal(b.act, "cut");
  return b;
};

test("the demonstration shows the partner handling the wheel and gives no slice credit", () => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage: 1 } }));
  let shown = false, cut = false;
  for (let n = 0; n < 600 && w.state.phase !== "boss"; n++) {
    step(w, input());
    const { boss, phase, warnings, active } = w.state;
    assert.equal(warnings.length, 0);
    if (boss) assert.equal(boss.x.removed, 0);
    if (phase !== "bossIntro" || !boss?.x.demo) continue;
    shown ||= boss.act === "cut" && boss.x.actor !== active;
    cut ||= boss.x.demoEnd === 1;
  }
  assert.ok(shown && cut, "the partner shows a real seam from its edge to center");
  assert.equal(w.state.phase, "boss");
  assert.equal(w.state.boss!.x.which, 0);
  assert.equal(w.state.boss!.x.cut, 0);
});

test("the parts follow the board and checkpoint slices stay served", () => {
  const w = start(2), b = w.state.boss!, parts = b.parts!;
  assert.deepEqual(parts.map((p) => p.id), ["slice", "slice", "slice", "slice", "slice", "slice", "seam", "seam", "wheel", "olive"]);
  assert.equal(b.x.bossSlice, 0);
  assert.equal(b.x.targetSlice, 4);
  assert.equal(parts[2].act, "gone");
  assert.equal(parts[4].act, "target");
  assert.ok(Math.abs(flatDist(PIZZA_CENTER, parts[8].pos) - PIZZA_RADIUS) < 1e-9);
  assert.ok(Math.abs(flatDist(PIZZA_CENTER, parts[6].pos) - PIZZA_RADIUS / 2) < 1e-9);
  const a = b.x.angle + (b.x.targetSlice + 0.5) * Math.PI / 3;
  assert.ok(Math.abs(parts[4].pos[0] - PIZZA_CENTER[0] - 3 * dirX(a)) < 1e-9);
  assert.ok(Math.abs(parts[4].pos[2] - PIZZA_CENTER[2] - 3 * dirZ(a)) < 1e-9);
});

test("off-line walking keeps the previous cut and points back at the cutter", () => {
  const w = start(), b = findWheel(w), cutAngle = b.x.angle;
  run(w, 4, () => aim(w), () => b.x.cut > 0.3);
  assert.ok(b.x.cut > 0.3 && b.x.cut < 0.8);
  const kept = b.x.cut;
  const wheel = [...b.parts![8].pos] as V3;
  moveTo(w, wheel[0] + dirX(b.parts![6].heading + Math.PI / 2) * 2.5, wheel[2] + dirZ(b.parts![6].heading + Math.PI / 2) * 2.5);
  run(w, 2, { action: true });
  assert.equal(b.x.angle, cutAngle);
  assert.equal(b.x.cut, kept);
  assert.equal(w.boss!.hint(w)?.hint, "pizza-wheel");
  run(w, 8, () => aim(w), () => b.x.which === 1);
  assert.equal(b.x.which, 1);
  assert.equal(b.x.removed, 0);
  assert.equal(b.parts![6].act, "cut");
});

test("the cut accepts local movement, rejecting a jump across it or buttons alone", () => {
  const w = start(), b = findWheel(w);
  moveTo(w, PIZZA_CENTER[0], PIZZA_CENTER[2]);
  run(w, 2, (t) => ({ action: t % 0.2 < 0.05, grab: t % 0.3 < 0.05 }));
  assert.ok(b.x.cut < 0.05);
  assert.equal(b.x.which, 0);
  assert.equal(b.x.removed, 0);
});

test("the later olive actually crosses the wheel and keeps the cut made so far", () => {
  const w = start(2), b = findWheel(w), olive = b.parts![9], wheel = b.parts![8];
  run(w, 6, () => aim(w), () => olive.act === "roll");
  assert.equal(olive.act, "roll");
  assert.ok(flatDist(olive.pos, wheel.pos) > 1.7);
  const before = b.x.cut;
  const log = run(w, 1.1, {}, () => b.x.bump > 0);
  assert.ok(tell(log, "olive"));
  assert.ok(b.x.bump > 0);
  assert.ok(b.x.cut >= before);
  run(w, 8, () => aim(w), () => b.x.which === 1);
  assert.equal(b.x.which, 1);
});

test("two seams serve each wedge visibly and the last wedge is ready for the normal carry", () => {
  const w = start(), b = w.state.boss!;
  for (const [i, target] of [2, 4, 0].entries()) {
    assert.equal(b.stage, i + 1);
    const before = b.x.removed;
    run(w, 18, () => aim(w), () => b.x.which === 1);
    assert.equal(b.x.removed, before);
    const log = run(w, 14, () => aim(w), () => b.act === "serve");
    assert.ok(tell(log, "slice"));
    const served = b.parts![target];
    assert.equal(served.act, "loose");
    run(w, 0.45);
    assert.ok(served.pos[1] > 0.5 && flatDist(served.pos, PIZZA_CENTER) > 4.2);
    run(w, 0.55);
    assert.equal(served.act, "gone");
  }
  assert.equal(b.act, "dizzy");
  run(w, 6);
  assert.equal(b.act, "dizzy");
  assert.ok(flatDist(b.pos, PIZZA_CENTER) > 7);
  run(w, 8, () => aim(w), () => flatDist(b.pos, active(w).pos) < 1);
  run(w, 0.2, { grab: true });
  assert.equal(b.act, "carried");
});

test("a wave olive travels from a bump and stuns a crook in its path", () => {
  const w = stage(0, 15, world), olive = w.state.idea!.parts![0];
  const [x, y, z] = olive.pos;
  assert.equal(y, 0.1);
  const c = crook(w, "shield", x + 2.3, z);
  setAct(c, "rest", 99);
  run(w, 1.3);
  assert.equal(olive.act, "ready");
  assert.equal(c.act, "rest");
  moveTo(w, x - 0.8, z);
  const log = run(w, 1);
  assert.ok(tell(log, "olive") && tell(log, "caught"));
  assert.equal(olive.act, "used");
  assert.ok(olive.pos[0] > x + 2);
  assert.equal(c.act, "dizzy");
  moveTo(w, 0, 15);
  run(w, 5);
  assert.equal(olive.act, "ready");
  assert.deepEqual(olive.pos, [x, y, z]);
});

test("Don's flying slice has height and sweeps through two actual crooks at most", () => {
  const w = stage(0, 12, { ...world, team: ["pepperoni", "lamine", "sprinkle"], joined: ["pepperoni"] });
  const row = [8, 6, 4].map((z) => {
    const c = crook(w, "shield", 0, z);
    setAct(c, "rest", 99);
    return c;
  });
  run(w, 0.05);
  assert.equal(w.state.button, "power");
  const log = run(w, 0.16, { action: true });
  const slice = w.state.powers![0];
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "start"));
  assert.equal(slice.act, "fly");
  assert.equal(slice.r, 0.9);
  assert.ok(slice.pos[1] > 0.8);
  run(w, 0.65);
  assert.deepEqual(row.map((c) => c.act), ["dizzy", "dizzy", "rest"]);
  assert.deepEqual(w.state.powers, []);
});

test("every Pepperoni sign has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
