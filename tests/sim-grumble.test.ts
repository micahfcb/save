import assert from "node:assert/strict";
import { test } from "node:test";
import { HOVER, type V3 } from "../src/contract.ts";
import { GRUMBLE_PILLOWS } from "../src/sim/bosses/grumble.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { grumble as signs } from "../src/ui/bosses/grumble.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const world = { world: "volcano" } as const;
const start = (bossStage: 1 | 2 | 3 = 1) => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const said = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);
function toward(w: World, p: V3) {
  const a = active(w);
  return flatDist(a.pos, p) > 0.28
    ? input({ camera: headingOf(p[0] - a.pos[0], p[2] - a.pos[2]), move: [0, 0.82] })
    : input();
}
function follow(w: World) {
  const h = w.boss!.hint(w);
  return h?.at ? toward(w, h.at) : input();
}

test("the introduction teaches with the partner and keeps the player's cork unspent", () => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 10, {}, () => w.state.phase === "boss");
  assert.ok(said(log, "hop") && said(log, "roll") && said(log, "plug"));
  assert.equal(w.state.warnings.length, 0);
  assert.equal(w.state.boss!.stage, 1);
  assert.equal(w.state.boss!.x.plugs, 0);
  assert.equal(w.state.boss!.x.landed, 0);
  assert.equal(w.state.boss!.parts![8].act, "ready");
});

test("steering off one cushion automatically moves the hero through an arc onto the next", () => {
  const w = start(), b = w.state.boss!, next = GRUMBLE_PILLOWS[1];
  put(active(w), GRUMBLE_PILLOWS[0][0], GRUMBLE_PILLOWS[0][2]);
  const log = run(w, 0.2, () => toward(w, next));
  assert.ok(said(log, "hop"));
  assert.equal(b.x.jump, 1);
  assert.equal(active(w).act, "bounce");
  assert.ok(active(w).pos[1] > HOVER + 0.85);
  run(w, 0.35);
  assert.equal(b.x.jump, 0);
  assert.equal(b.x.pillow, 1);
  assert.ok(b.x.landed & 2);
  assert.ok(flatDist(active(w).pos, next) < 0.15);
});

test("a missed gap returns to a nearby safe pillow without granting landing credit", () => {
  const w = start(), b = w.state.boss!;
  put(active(w), GRUMBLE_PILLOWS[0][0], GRUMBLE_PILLOWS[0][2]);
  step(w, input());
  put(active(w), 2.3, 10.9);
  const p = [...active(w).pos];
  const rescue = run(w, 0.24);
  assert.ok(said(rescue, "rescue"));
  assert.equal(b.x.jump, 2);
  assert.ok(hypXZ(active(w).pos, p) > 0.5);
  run(w, 0.34);
  assert.equal(b.x.jump, 0);
  assert.equal(b.x.landed, 0);
  assert.equal(b.x.pillow, 0);
});

function hypXZ(a: V3, b: number[]) {
  return Math.hypot(a[0] - b[0], a[2] - b[2]);
}

test("in later rounds an emptied pillow compresses, sinks and inflates back", () => {
  const w = start(2), b = w.state.boss!, pillow = b.parts![1];
  put(active(w), pillow.pos[0], pillow.pos[2]);
  const log = run(w, 0.16, () => toward(w, GRUMBLE_PILLOWS[2]));
  assert.ok(said(log, "squash"));
  assert.equal(pillow.act, "squash");
  run(w, 1.14);
  assert.equal(pillow.act, "sink");
  assert.ok(pillow.pos[1] < 0);
  run(w, 1.3);
  assert.equal(pillow.act, "ready");
  assert.ok(Math.abs(pillow.pos[1] - 0.16) < 1e-9);
});

test("seeing the cork or holding buttons does not grant a hop or a plug", () => {
  const w = start(), b = w.state.boss!, c = b.parts![8];
  put(active(w), c.pos[0], c.pos[2] + 0.75);
  run(w, 1.7, { move: [0, 0.33], action: true, grab: true });
  assert.equal(b.x.landed, 0);
  assert.equal(b.x.plugs, 0);
  assert.equal(c.act, "ready");
});

test("a brush leaves the cork ready, and a steady lean starts it rolling", () => {
  const w = start(), b = w.state.boss!, c = b.parts![8];
  run(w, 18, () => follow(w), () => b.x.pillow === 3 && !b.x.jump);
  assert.equal(b.x.pillow, 3);
  run(w, 0.16, () => toward(w, c.pos));
  assert.equal(c.act, "ready");
  assert.ok(b.x.lean > 0.05 && b.x.lean < 0.9);
  run(w, 0.14);
  assert.equal(b.x.lean, 0);
  const log = run(w, 0.74, () => toward(w, c.pos), () => c.act === "roll");
  assert.ok(said(log, "roll"));
  assert.equal(c.act, "roll");
});

test("the two final vents close separately and a sneeze leaves the first cork seated", () => {
  const w = start(3), b = w.state.boss!, vents = b.parts!.slice(10, 12);
  const first = run(w, 30, () => follow(w), () => b.x.plugs === 1);
  assert.ok(said(first, "roll") && said(first, "plug"));
  assert.equal(vents[0].act, "closed");
  assert.equal(b.parts![8].act, "plugged");
  assert.ok(flatDist(vents[0].pos, b.parts![8].pos) < 0.05);
  assert.notEqual(vents[1].act, "closed");
  assert.ok(said(run(w, 14), "sneeze"));
  assert.equal(b.x.plugs, 1);
  assert.equal(vents[0].act, "closed");
  const second = run(w, 34, () => follow(w), () => b.act === "dizzy");
  assert.ok(said(second, "plug"));
  assert.equal(b.act, "dizzy");
  assert.equal(vents[1].act, "closed");
});

test("all checkpoint starts can finish by following the hints and grab the boss", () => {
  for (const from of [1, 2, 3] as const) {
    const w = start(from), b = w.state.boss!;
    const log = run(w, 55, () => follow(w), () => b.act === "dizzy");
    assert.equal(log.all.filter(({ e }) => e.type === "boss" && e.what === "plug").length, 5 - from);
    assert.equal(b.act, "dizzy");
    run(w, 12, () => follow(w), () => flatDist(active(w).pos, b.pos) < 0.9);
    run(w, 0.2, { grab: true });
    assert.equal(b.act, "carried");
  }
});

test("a wave cushion springs the hero and can stun a nearby crook", () => {
  const w = stage(0, 15, world), p = w.state.idea!.parts![0];
  const c = crook(w, "shield", p.pos[0] + 0.35, p.pos[2]);
  setAct(c, "rest", 99);
  run(w, 1.3);
  put(active(w), p.pos[0] - 0.14, p.pos[2] + 0.42);
  const log = run(w, 0.22, { move: [0, 0.36] });
  assert.ok(said(log, "hop") && said(log, "caught"));
  assert.ok(active(w).pos[1] > HOVER + 0.6);
  assert.equal(c.act, "dizzy");
  assert.equal(p.act, "sink");
  run(w, 2);
  assert.equal(p.act, "ready");
});

test("the hero's gold bubble rises and pops at an actual crook", () => {
  const w = stage(0, 12, { ...world, team: ["grumble", "lamine", "sprinkle"], joined: ["grumble"] });
  const c = crook(w, "shield", 0, 7.1);
  setAct(c, "rest", 99);
  run(w, 0.05);
  assert.equal(w.state.button, "power");
  run(w, 0.17, { action: true });
  const bubble = w.state.powers![0];
  assert.equal(bubble.act, "float");
  assert.equal(bubble.r, 0.82);
  assert.ok(bubble.pos[1] > 0.8);
  run(w, 0.23);
  assert.equal(c.act, "dizzy");
  assert.equal(bubble.act, "pop");
  run(w, 0.45);
  assert.deepEqual(w.state.powers, []);
});

test("every Grumble sign has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
