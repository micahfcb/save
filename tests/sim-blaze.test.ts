import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { END, KNOT } from "../src/sim/blaze/hose.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf } from "../src/sim/math.ts";
import { active, type World } from "../src/sim/world.ts";
import { blaze as signs } from "../src/ui/bosses/blaze.ts";
import { TAPS } from "../src/worlds/firehouse.ts";
import { input, put, run, setup } from "./help/sim.ts";

function start(stage: 1 | 2 | 3, losses = 1): World {
  return createWorld(setup({ world: "firehouse", pals: 5, losses, from: { wave: 3, bossStage: stage } }));
}

function standBy(w: World, p: V3, distance = 1.4): void {
  const a = put(active(w), p[0], p[2] + distance);
  a.heading = headingOf(p[0] - a.pos[0], p[2] - a.pos[2]);
}

function bossReady(w: World): void {
  run(w, 9, {}, () => w.state.phase === "boss" && w.state.boss?.parts?.[0].act === "lie");
  assert.equal(w.state.phase, "boss");
  assert.equal(w.state.boss?.parts?.[0].act, "lie");
}

function grabEnd(w: World): void {
  const [end] = w.state.boss!.parts!;
  standBy(w, end.pos);
  step(w, input());
  assert.equal(w.state.grabTarget, END);
  step(w, input({ grab: true }));
  assert.equal(end.act, "held");
  assert.equal(active(w).carries, undefined);
}

function connect(w: World): void {
  const b = w.state.boss!;
  standBy(w, TAPS[b.x.tap]);
  run(w, 0.2);
  assert.equal(b.parts![0].act, "lock");
  assert.equal(b.parts![2 + b.x.tap].act, "open");
}

function takeAim(w: World, p: V3): void {
  standBy(w, p, 3.6);
  step(w, input());
}

test("the harmless intro demonstrates the full hose sequence", () => {
  const w = start(1, 0);
  const seen = new Set<string>();
  for (let i = 0; i < 500 && w.state.phase !== "boss"; i++) {
    step(w, input());
    if (w.state.phase !== "bossIntro") continue;
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  assert.equal(w.state.phase, "boss");
  for (const event of ["slide", "hose", "lock", "water", "out", "rev"]) assert.ok(seen.has(event), event);
});

test("the end goes in the hero's hands and only the awake hydrant opens", () => {
  const w = start(1);
  bossReady(w);
  grabEnd(w);
  const b = w.state.boss!;
  const wrong = (b.x.tap + 1) % TAPS.length;
  standBy(w, TAPS[wrong]);
  run(w, 0.2);
  assert.equal(b.parts![0].act, "held");
  assert.equal(b.parts![2 + wrong].act, "sleep");
  connect(w);
  run(w, 3, {}, () => b.parts![1].act === "held");
  assert.equal(b.parts![1].act, "held");
  assert.equal(b.x.who, active(w).id);
});

test("the short hose reaches the closer hydrant and holds water until a kick", () => {
  const w = start(2);
  bossReady(w);
  grabEnd(w);
  const b = w.state.boss!;
  const first = b.x.tap;
  standBy(w, TAPS[first]);
  run(w, 0.2);
  assert.equal(b.parts![0].act, "held");
  assert.equal(b.parts![2 + first].act, "sleep");
  assert.equal(b.x.tap, b.x.near);
  assert.notEqual(b.x.tap, first);
  connect(w);
  const knot = b.parts![5];
  run(w, 0.8, {}, () => knot.act === "swell");
  assert.equal(knot.act, "swell");
  assert.equal(b.parts![1].act, "lie");
  takeAim(w, knot.pos);
  assert.equal(w.state.target, KNOT);
  step(w, input({ action: true }));
  run(w, 0.8, {}, () => knot.act === "pop");
  assert.equal(knot.act, "pop");
  run(w, 3, {}, () => b.parts![1].act === "held");
  assert.equal(b.parts![1].act, "held");
});

test("a kick does no damage to the flame", () => {
  const w = start(1);
  bossReady(w);
  const b = w.state.boss!;
  takeAim(w, b.pos);
  step(w, input({ action: true }));
  const log = run(w, 0.75);
  assert.ok(log.all.some(({ e }) => e.type === "boss" && e.what === "pat"));
  assert.equal(b.x.soak, 0);
  assert.equal(b.stage, 1);
});

test("the third stage requires putting out both flames", () => {
  const w = start(3);
  bossReady(w);
  grabEnd(w);
  connect(w);
  const b = w.state.boss!;
  const [, nozzle, , , , knot, twin] = b.parts!;
  run(w, 0.8, {}, () => knot.act === "swell");
  takeAim(w, knot.pos);
  step(w, input({ action: true }));
  run(w, 3, {}, () => nozzle.act === "held");
  assert.equal(nozzle.act, "held");
  run(w, 5, () => {
    standBy(w, b.pos, 3.2);
    return {};
  }, () => b.act === "wet" || twin.act === "wet");
  assert.ok(b.act === "wet" || twin.act === "wet");
  assert.notEqual(b.act, "dizzy");
  run(w, 6, () => {
    standBy(w, b.act === "wet" ? twin.pos : b.pos, 3.2);
    return {};
  }, () => b.act === "dizzy");
  assert.equal(b.act, "dizzy");
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
