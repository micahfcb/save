import assert from "node:assert/strict";
import { test } from "node:test";
import { isFree } from "../src/sim/ground.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { printlab } from "../src/sim/levels/printlab.ts";
import { run as play } from "../src/sim/players/run.ts";
import { isOdd, nameOf, oddOne, type Rig } from "../src/sim/spools.ts";
import type { World } from "../src/sim/world.ts";
import { DESKS, PLATES, STANDS } from "../src/worlds/printlab.ts";
import { active, input, put, run, setup, units } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3) => {
  const w = createWorld(setup({ world: "printlab", pals: 5, from: { wave: 3, bossStage } }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 30) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
const rigOf = (w: World) => (w.state.boss ?? w.state.idea) as unknown as Rig;
/** He goes to a spool and takes it with the grab button. */
function take(w: World, i: number): void {
  const [x, , z] = STANDS[i];
  put(active(w), x, z + 1.2).heading = 0;
  run(w, 2, (t) => ({ grab: t > 0.1 && t < 0.2 }), () => rigOf(w).x.held === i + 1);
  assert.equal(rigOf(w).x.held, i + 1);
}
const spools = (w: World) => (run(w, 20, {}, () => oddOne(rigOf(w)) >= 0), oddOne(rigOf(w)));
const bring = (w: World) => {
  const b = w.state.boss!;
  put(active(w), b.pos[0], b.pos[2] + 2.8).heading = 0;
  run(w, 0.1);
};
const kick = (w: World, act: string) => {
  const b = w.state.boss!;
  put(active(w), b.pos[0], b.pos[2] + 5).heading = 0;
  run(w, 4, (t) => ({ action: t % 1.5 > 0.8 && t % 1.5 < 0.9 }), () => b.act === act || (act === "open" && !b.x.lid));
};

test("stands, plates and small printers are easy to reach, and the waves have all four kinds", () => {
  const w = createWorld(setup({ world: "printlab" }));
  for (const [x, , z] of STANDS) assert.ok(isFree(w.ground, x, z + 1.2, 0.6));
  for (const [x, , z] of PLATES) assert.ok(isFree(w.ground, x, z, 1.4));
  for (const [x, , z] of DESKS) assert.ok([[2.4, 0], [-2.4, 0], [0, 2.4]].some(([a, b]) => isFree(w.ground, x + a, z + b, 0.6)));
  const all = printlab[0].waves.flat();
  assert.ok(all.length >= 15 && new Set(all).size === 4 && printlab[0].waves.every((v) => v.length <= 8));
});

test("in a wave the other colour ties up the crooks round a small printer, and its own colour prints a duck", () => {
  for (const right of [true, false]) {
    const w = createWorld(setup({ world: "printlab", pals: 5 }));
    run(w, 10, {}, () => w.state.phase === "wave");
    const rig = rigOf(w);
    const odd = oddOne(rig);
    assert.equal(w.state.hint, nameOf(rig, odd));
    // Far away, so that the grab button is for the spool.
    const crooks = units(w).filter((u) => u.side === "crook");
    const hold = (x: number, z: number) => crooks.forEach((c, i) => put(c, x + i * 0.8, z));
    hold(-3, -14);
    take(w, right ? odd : 1 - odd);
    hold(DESKS[0][0] + 2, DESKS[0][2] + 5);
    put(active(w), DESKS[0][0] + 2, DESKS[0][2] + 1.2);
    const seen = new Set<string>();
    run(w, 2.5, () => (w.state.events.forEach((e) => e.type === "boss" && seen.add(e.what)), {}));
    assert.ok(seen.has(right ? "noodles" : "duck"));
    assert.equal(crooks.filter((c) => c.act === "dizzy").length >= 3, right);
  }
});

test("the show: the partner brings the other colour, he prints noodles and frees himself, and nobody is hurt", () => {
  const w = createWorld(setup({ world: "printlab", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let t = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") t += 1 / 60;
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
  }
  for (const what of ["spool", "load", "spag", "noodle", "free"]) assert.ok(seen.has(what), what);
  assert.ok(t <= 6.1, `${t}`);
  assert.equal(w.state.boss!.stage, 1);
});

test("two spools, then a lid, then three spools: every sign names the right colour, and at the end he can be lifted", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const [stage, lid, many] of [[1, 0, 2], [2, 1, 2], [3, 1, 3]]) {
    const i = spools(w);
    assert.deepEqual([b.stage, b.x.lid, b.parts!.slice(0, 3).filter((p) => p.act === "stand").length], [stage, lid, many]);
    assert.equal([0, 1, 2].filter((k) => k < many && isOdd(rigOf(w), k)).length, 1);
    const name = nameOf(rigOf(w), i);
    run(w, 6, {}, () => w.state.hint === name);
    assert.equal(w.state.hint, name);
    take(w, i);
    if (lid) {
      run(w, 0.05);
      assert.equal(w.state.hint, "lid");
      bring(w);
      assert.equal(b.x.held, i + 1);
      kick(w, "open");
    }
    assert.equal(b.x.lid, 0);
    bring(w);
    until(w, "noodle", 4);
    kick(w, "hurt");
    assert.equal(b.act, "hurt");
  }
  until(w, "dizzy");
  run(w, 2, {}, () => w.state.hint === "grab");
  assert.equal(w.state.hint, "grab");
});

test("his own colour makes him glad, and a ball alone does nothing", () => {
  const w = start(1);
  const b = w.state.boss!;
  const i = spools(w);
  take(w, 1 - i);
  bring(w);
  until(w, "yum", 3);
  run(w, 20, {}, () => b.act === "print");
  const seen: string[] = [];
  put(active(w), b.pos[0], b.pos[2] + 5).heading = 0;
  run(w, 4, (t) => ({ action: t % 1.2 > 0.8 && t % 1.2 < 0.9 }), () => (w.state.events.forEach((e) => e.type === "boss" && seen.push(e.what)), seen.includes("pat")));
  assert.ok(seen.includes("pat") && b.stage === 1);
});

test("nobody kicks him in time: he sucks the noodles in, and it starts again without a loss", () => {
  const w = start(1);
  const b = w.state.boss!;
  take(w, spools(w));
  bring(w);
  until(w, "noodle", 4);
  put(active(w), 0, 15);
  until(w, "free", 12);
  assert.ok(spools(w) >= 0);
  assert.equal(b.stage, 1);
});

test("after some time in vain the partner brings the spool once", () => {
  const w = start(1);
  const b = w.state.boss!;
  const far = (t: number) => ({ move: [0, Math.sin(t * 3)] as [number, number] });
  put(active(w), 0, 15);
  run(w, 90, far, () => b.x.teach === 1);
  assert.equal(b.x.shows, 1);
  run(w, 14, far, () => b.act === "noodle");
  assert.equal(b.act, "noodle");
});

test("a beginner wins, whoever only hammers does not", () => {
  const at = setup({ world: "printlab", pals: 42 });
  assert.equal(play(at, "beginner").end, "won");
  assert.notEqual(play({ ...at, from: { wave: 3, bossStage: 1 } }, "masher", 240).end, "won");
});
