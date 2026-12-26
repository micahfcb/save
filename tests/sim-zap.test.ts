import assert from "node:assert/strict";
import { test } from "node:test";
import { isFree } from "../src/sim/ground.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { storm } from "../src/sim/levels/storm.ts";
import { run as play } from "../src/sim/players/run.ts";
import { darkOnes, SPARK } from "../src/sim/spark.ts";
import type { World } from "../src/sim/world.ts";
import { BULBS, PLUGS } from "../src/worlds/storm.ts";
import { active, input, put, run, setup, units } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3) => {
  const w = createWorld(setup({ world: "storm", pals: 5, from: { wave: 3, bossStage } }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 30) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
/** He is caught, and the spark is carried to the first dark bulb. */
function light(w: World): void {
  const s = w.state.spark!;
  run(w, 30, {}, () => s.unit === w.state.active);
  assert.equal(s.unit, w.state.active, "the touch charges him");
  const b = darkOnes(s)[0];
  put(active(w), b.pos[0] + SPARK.touch - 0.3, b.pos[2]);
  run(w, 0.1);
  assert.ok(b.lit && s.unit === null, "the bulb burns, and the spark is used");
}
const kick = (w: World) => {
  const b = until(w, "empty");
  put(active(w), b.pos[0], b.pos[2] + 4).heading = 0;
  run(w, 4, (t) => ({ action: t % 1.5 > 0.8 && t % 1.5 < 0.9 }), () => b.act === "hurt");
  assert.equal(b.act, "hurt");
};

test("the ways to the bulbs are free, and the waves have all four kinds", () => {
  const w = createWorld(setup({ world: "storm" }));
  for (const [x, , z] of [...PLUGS, ...BULBS.flatMap((b) => (b.to ? [b.pos, b.to] : []))]) assert.ok(isFree(w.ground, x, z, 0.6), `${x} ${z}`);
  const all = storm[0].waves.flat();
  assert.ok(all.length >= 15 && new Set(all).size === 4 && storm[0].waves.every((v) => v.length <= 8));
});

test("in a wave a plate gives a spark, and the bulb that it lights knocks down everybody around it", () => {
  const w = createWorld(setup({ world: "storm", pals: 5 }));
  run(w, 10, {}, () => w.state.phase === "wave");
  const s = w.state.spark!;
  put(active(w), PLUGS[0][0], PLUGS[0][2]);
  run(w, 0.05);
  assert.equal(s.unit, w.state.active);
  assert.equal(w.state.hint, "bulb");
  const crooks = units(w).filter((u) => u.side === "crook");
  crooks.forEach((c, i) => put(c, -8.4 + Math.cos(i) * 3, -0.6 + Math.sin(i) * 3));
  put(active(w), -8.4 + 2, -0.6);
  run(w, 0.05);
  assert.ok(s.bulbs[0].lit);
  assert.ok(crooks.every((c) => c.act === "dizzy"));
  run(w, SPARK.burn + 0.5);
  assert.ok(!s.bulbs[0].lit, "in a wave it goes out again");
});

test("the show: he tags the partner, she lights a bulb, he takes the light back, and nobody is hurt", () => {
  const w = createWorld(setup({ world: "storm", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  while (w.state.phase !== "boss") {
    step(w, input());
    for (const e of w.state.events) if (e.type === "spark") seen.add(e.what);
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
  }
  for (const what of ["on", "lit", "dark"]) assert.ok(seen.has(what), what);
  assert.ok(w.state.spark!.bulbs.every((b) => !b.lit));
  assert.equal(w.state.boss!.x.lit, 0);
});

test("two, three and four bulbs, one kick each, then he can be lifted", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const [stage, need] of [[1, 2], [2, 3], [3, 4]]) {
    run(w, 5, {}, () => b.stage === stage && b.act !== "refill");
    assert.deepEqual([b.stage, b.x.need], [stage, need]);
    for (let i = 0; i < need; i++) {
      assert.notEqual(b.act, "empty");
      light(w);
    }
    kick(w);
  }
  until(w, "dizzy");
  run(w, 2, {}, () => w.state.hint === "grab");
  assert.equal(w.state.hint, "grab");
});

test("a ball does nothing while he has light, and hammering sprays the spark away", () => {
  const w = start(1);
  const b = w.state.boss!;
  put(active(w), b.pos[0], b.pos[2] + 5).heading = 0;
  run(w, 3, (t) => ({ action: t % 1 > 0.8 && t % 1 < 0.9 }), () => w.state.events.some((e) => e.type === "boss" && e.what === "pat"));
  assert.ok(!["hurt", "dizzy"].includes(b.act) && b.stage === 1);
  const s = w.state.spark!;
  run(w, 20, {}, () => s.unit === w.state.active);
  put(active(w), 0, 14);
  const sprayed = () => w.state.events.some((e) => e.type === "spark" && e.what === "spray");
  run(w, 3, (t) => ({ action: t % 0.4 < 0.1 }), sprayed);
  assert.ok(sprayed() && (s.unit === null || s.left < 0.7), `${s.left}`);
});

test("a switch passes the spark to the partner", () => {
  const w = start(3);
  const s = w.state.spark!;
  run(w, 20, {}, () => s.unit === w.state.active);
  const other = w.state.partner;
  run(w, 0.1, (t) => ({ swap: t < 0.02 }));
  assert.equal(w.state.active, other);
  assert.equal(s.unit, other);
});

test("nobody kicked in time: one bulb goes out and the others stay", () => {
  const w = start(1);
  light(w);
  light(w);
  const b = until(w, "empty");
  put(active(w), 0, 15);
  run(w, 14, {}, () => b.act === "still");
  assert.equal(b.stage, 1);
  assert.equal(w.state.spark!.bulbs.filter((l) => l.lit).length, 1);
});

test("after some time in vain the partner shows it once", () => {
  const w = start(1);
  const b = w.state.boss!;
  // He runs up and down far from every bulb.
  run(w, 75, (t) => ({ move: [0, Math.sin(t * 3)] }), () => b.x.teach === 1);
  assert.equal(b.x.shows, 1);
  run(w, 14, (t) => ({ move: [0, Math.sin(t * 3)] }), () => b.x.lit > 0);
  assert.ok(b.x.lit > 0 && b.x.carries === 0, "the partner has lit it");
});

test("a beginner wins, whoever only hammers does not", () => {
  const at = setup({ world: "storm", pals: 42 });
  assert.equal(play(at, "beginner").end, "won");
  assert.notEqual(play({ ...at, from: { wave: 3, bossStage: 1 } }, "masher", 240).end, "won");
});
