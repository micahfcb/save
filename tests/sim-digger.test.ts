import assert from "node:assert/strict";
import { test } from "node:test";
import { isFree } from "../src/sim/ground.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { building } from "../src/sim/levels/building.ts";
import { MAGNET, type Rig } from "../src/sim/magnet.ts";
import { run as play } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { MIDDLE, PEDALS } from "../src/worlds/building.ts";
import { active, input, put, run, setup, units } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3) => {
  const w = createWorld(setup({ world: "building", pals: 5, from: { wave: 3, bossStage } }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 30) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
/** The played hero kicks once, from here, at whatever has the mark. */
const kickFrom = (w: World, x: number, z: number, heading: number) => {
  put(active(w), x, z).heading = heading;
  run(w, 0.3, {});
  run(w, 0.8, (t) => ({ action: t < 0.05 }));
};
/** He stands under the magnet, it feels him, and a ball meets the pedal. */
function drop(w: World): void {
  const b = w.state.boss!;
  const m = b.parts![0];
  run(w, 20, {}, () => b.act === "drive" && m.act === "swing" && b.x.rest <= 0);
  put(active(w), MIDDLE[0], 14);
  b.pos[0] = m.pos[0];
  b.pos[2] = m.pos[2];
  run(w, 0.05);
  assert.equal(m.act, "feel");
  assert.equal(w.state.hint, "pedal");
  kickFrom(w, PEDALS[1][0], PEDALS[1][2] + 5, 0);
}
const pull = (w: World) => {
  const b = until(w, "bonk", 2);
  assert.equal(w.state.hint, "hat");
  put(active(w), b.pos[0], b.pos[2] + 2).heading = 0;
  run(w, 3, (t) => ({ grab: t % 1 > 0.5 && t % 1 < 0.6 }), () => b.act === "bare");
  assert.equal(b.act, "bare");
};
const kick = (w: World) => {
  const b = until(w, "held", 2);
  assert.ok(b.x.caught > 0);
  put(active(w), b.pos[0], b.pos[2] + 5).heading = 0;
  run(w, 4, (t) => ({ action: t % 1.5 > 0.8 && t % 1.5 < 0.9 }), () => b.act === "hurt");
  assert.equal(b.act, "hurt");
};

test("the magnet, its ways and the pedals stand on open sand, and the waves have all four kinds", () => {
  const w = createWorld(setup({ world: "building" }));
  for (const [x, , z] of PEDALS) assert.ok(isFree(w.ground, x, z, 1.4));
  for (let a = 0; a < 6.28; a += 0.4) assert.ok(isFree(w.ground, MIDDLE[0] + Math.sin(a) * 5, MIDDLE[2] - Math.cos(a) * 5, 1.4));
  const all = building[0].waves.flat();
  assert.ok(all.length >= 15 && new Set(all).size === 4 && building[0].waves.every((v) => v.length <= 8));
});

test("in a wave a pedal drops the magnet, and everybody under it is dizzy", () => {
  const w = createWorld(setup({ world: "building", pals: 5 }));
  run(w, 10, {}, () => w.state.phase === "wave");
  const m = (w.state.idea as unknown as Rig).parts[0];
  const crooks = units(w).filter((u) => u.side === "crook");
  const under = () => crooks.forEach((c, i) => put(c, m.pos[0] + Math.cos(i) * 1.2, m.pos[2] + Math.sin(i) * 1.2));
  under();
  put(active(w), PEDALS[0][0], PEDALS[0][2] + 5).heading = 0;
  run(w, 0.05);
  assert.equal(m.act, "feel");
  assert.equal(w.state.hint, "trap");
  run(w, 3, (t) => (under(), { action: t < 0.05 }), () => m.act === "drop");
  assert.equal(m.act, "drop");
  run(w, MAGNET.drop + 0.05, () => (under(), {}));
  assert.ok(crooks.filter((c) => c.act === "dizzy").length >= 2);
});

test("the show: he rolls under the magnet, the partner kicks the pedal, he hangs, and nobody is hurt", () => {
  const w = createWorld(setup({ world: "building", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let t = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") t += 1 / 60;
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
  }
  for (const what of ["feel", "press", "hang", "loose"]) assert.ok(seen.has(what), what);
  assert.ok(t <= 6.1, `${t}`);
  assert.equal(w.state.boss!.stage, 1);
  assert.equal(w.state.boss!.pos[1], 0);
});

test("no hat, one hat, two hats: then he can be lifted", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const [stage, hats] of [[1, 0], [2, 1], [3, 2]]) {
    run(w, 5, {}, () => b.stage === stage && b.act === "drive");
    assert.deepEqual([b.stage, b.x.hats], [stage, hats]);
    for (let i = 0; i < hats; i++) {
      drop(w);
      pull(w);
      assert.equal(b.x.hats, hats - i - 1);
    }
    drop(w);
    kick(w);
  }
  until(w, "dizzy");
  run(w, 2, {}, () => w.state.hint === "grab");
  assert.equal(w.state.hint, "grab");
});

test("a ball does nothing to him on the ground, and a pedal does nothing while he is far from the magnet", () => {
  const w = start(1);
  const b = until(w, "drive");
  // Not while the magnet feels him: then the ball is for a pedal.
  run(w, 5, {}, () => b.parts![0].act === "swing");
  b.x.rest = 9;
  b.pos[0] = 0;
  b.pos[2] = -9;
  put(active(w), 0, -4).heading = 0;
  const seen: string[] = [];
  run(w, 4, (t) => ({ action: t % 1.2 > 0.8 && t % 1.2 < 0.9 }), () => (w.state.events.forEach((e) => e.type === "boss" && seen.push(e.what)), seen.includes("pat")));
  assert.ok(seen.includes("pat") && b.stage === 1 && b.act !== "hurt");
  run(w, 20, {}, () => b.act === "drive" && b.parts![0].act === "swing");
  b.pos[0] = -9;
  b.pos[2] = -3;
  kickFrom(w, PEDALS[1][0], PEDALS[1][2] + 3, 0);
  assert.equal(b.x.caught, 0);
  assert.notEqual(b.act, "held");
});

test("nobody kicks him in time: he falls down, and it starts again without a loss", () => {
  const w = start(1);
  drop(w);
  const b = until(w, "held", 2);
  put(active(w), 0, 15);
  run(w, 9, {}, () => b.act === "still");
  assert.equal(b.act, "still");
  assert.deepEqual([b.stage, b.pos[1]], [1, 0]);
});

test("after some time in vain the partner presses the pedal once", () => {
  const w = start(1);
  const b = w.state.boss!;
  // He runs up and down far from the magnet.
  const far = (t: number) => ({ move: [0, Math.sin(t * 3)] as [number, number] });
  put(active(w), 0, 15);
  run(w, 90, far, () => b.x.teach === 1);
  assert.equal(b.x.shows, 1);
  run(w, 14, far, () => b.act === "held");
  assert.equal(b.act, "held");
});

test("a beginner wins, whoever only hammers does not", () => {
  const at = setup({ world: "building", pals: 42 });
  assert.equal(play(at, "beginner").end, "won");
  assert.notEqual(play({ ...at, from: { wave: 3, bossStage: 1 } }, "masher", 240).end, "won");
});

test("whoever stands on a pedal presses it while the magnet feels him, and only then", () => {
  for (const k of [0, 1]) {
    const w = start(1);
    const b = w.state.boss!;
    const m = b.parts![0];
    run(w, 20, {}, () => b.act === "drive" && m.act === "swing" && b.x.rest <= 0);
    b.pos[0] = 12;
    b.pos[2] = 12;
    put(active(w), PEDALS[k][0], PEDALS[k][2]);
    run(w, 0.5, () => { b.pos[0] = 12; b.pos[2] = 12; return input(); });
    assert.equal(m.act, "swing", "no iron, no fall");
    b.pos[0] = m.pos[0];
    b.pos[2] = m.pos[2];
    run(w, 0.6, () => { put(active(w), PEDALS[k][0], PEDALS[k][2]); return input(); });
    assert.equal(m.act, "drop");
  }
});
