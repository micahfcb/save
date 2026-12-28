import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { active, setAct, type World } from "../src/sim/world.ts";
import { splinter as signs } from "../src/ui/bosses/splinter.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

function start(bossStage: 1 | 2 | 3): World {
  const w = createWorld(setup({ world: "sawdust", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 15, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function enterLane(w: World): void {
  const b = w.state.boss!;
  const [x, , z] = b.parts![5].pos;
  put(active(w), x, z);
  run(w, 8, {}, () => b.act === "balance" && -b.x.side * b.x.tilt >= 0.1);
  assert.equal(b.act, "balance");
  assert.ok(-b.x.side * b.x.tilt >= 0.1);
}
function standAtPeg(w: World): void {
  const b = w.state.boss!, [x, , z] = b.parts![2 + b.x.peg].pos;
  put(active(w), x, z);
  run(w, 0.3);
  assert.equal(w.state.target, -4 - b.x.peg);
}
function tap(w: World): void {
  step(w, input({ action: true }));
  step(w, input());
}

test("the short harmless introduction shows the seesaw tilt and raise a peg", () => {
  const w = createWorld(setup({ world: "sawdust", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let duration = 0;
  for (let i = 0; i < 900 && w.state.phase !== "boss"; i++) {
    step(w, input());
    if (w.state.phase === "bossIntro") duration += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.equal(w.state.phase, "boss");
  assert.ok(seen.has("balance"), [...seen].join());
  assert.ok(duration < 6.1, String(duration));
});
test("attacking the boss or the covered peg does not advance a round", () => {
  const w = start(1), b = w.state.boss!, [x, , z] = b.parts![2].pos;
  put(active(w), b.pos[0], b.pos[2] + 1);
  tap(w);
  put(active(w), x, z);
  tap(w);
  run(w, 0.7);
  assert.equal(b.act, "lure");
  assert.equal(b.x.seated, 0);
  assert.equal(b.parts![2].act, "covered");
  assert.equal(w.state.ball.state, "ready");
});
test("a bent peg needs a separate stomp before it seats and moving planks preserves it", () => {
  const w = start(2), b = w.state.boss!;
  enterLane(w);
  assert.equal(b.parts![2].act, "bent");
  standAtPeg(w);
  tap(w);
  assert.equal(b.act, "straighten");
  run(w, 0.5);
  assert.equal(b.x.seated, 0);
  assert.equal(b.parts![2].act, "loose");
  tap(w);
  run(w, 1.2);
  assert.equal(b.stage, 2);
  assert.equal(b.x.peg, 1);
  assert.equal(b.x.d0, 1);
  assert.equal(b.parts![2].act, "seated");
  assert.equal(b.x.board, 1);
  enterLane(w);
  assert.equal(b.parts![3].act, "loose");
});
test("a moving stomp is ignored and releasing the stick can queue a stomp", () => {
  const w = start(3), b = w.state.boss!;
  enterLane(w);
  const [x, , z] = b.parts![2].pos;
  put(active(w), x, z);
  run(w, 0.3);
  assert.equal(b.x.pressure, 1);
  step(w, input({ move: [1, 0], action: true }));
  assert.equal(b.act, "balance");
  assert.equal(b.x.queue, 0);
  assert.equal(b.x.pressure, 0);
  step(w, input({ move: [-1, 0] }));
  step(w, input({ action: true }));
  assert.equal(b.x.queue, 1);
  run(w, 0.28);
  assert.equal(b.act, "stamp");
});
test("seating all three pegs opens the standard grab without attacking Splinter", () => {
  const w = start(3), b = w.state.boss!;
  for (let i = 0; i < 3; i++) {
    assert.equal(b.x.peg, i);
    enterLane(w);
    standAtPeg(w);
    tap(w);
    const log = run(w, 1.2);
    assert.ok(log.all.some(({ e }) => e.type === "boss" && e.what === "seat"));
    assert.equal(b.x.seated, i + 1);
  }
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 0.6).heading = Math.PI;
  run(w, 0.08);
  step(w, input({ grab: true }));
  assert.equal(b.act, "carried");
});
test("the mallet sends a visible ripple that lifts crooks near the offcut", () => {
  const w = stage(0, 15, { world: "painting", team: ["splinter", "sprinkle", "lamine", "word", "pitch"] });
  const center = crook(w, "shield", 0, 11), side = crook(w, "shield", 1.85, 11), distant = crook(w, "shield", 4.2, 11);
  for (const c of [center, side, distant]) setAct(c, "rest", 99);
  tap(w);
  let lift = 0, crest = 0;
  const phases = new Set<string>();
  const log = run(w, 1.25, () => {
    for (const shot of w.state.powers ?? []) {
      phases.add(shot.act);
      crest = Math.max(crest, shot.r);
    }
    lift = Math.max(lift, side.pos[1]);
    return {};
  });
  assert.deepEqual([...phases], ["raise", "ripple", "fade"]);
  assert.ok(crest > 2.4 && lift > 0.8);
  assert.equal(center.act, "dizzy");
  assert.equal(side.act, "dizzy");
  assert.equal(distant.act, "rest");
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 2));
});
test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
