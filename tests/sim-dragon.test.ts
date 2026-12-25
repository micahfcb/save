import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { active, put, run, setup } from "./help/sim.ts";

const KEYS = ["inL", "inR", "inF", "inT"];
const boss = (w: World) => w.state.boss!;
function fight(bossStage: 1 | 2 | 3, more = {}): World {
  const w = createWorld(setup({ world: "origami", pals: 42, losses: 1, from: { wave: 3, bossStage }, ...more }));
  run(w, 20, {}, () => w.state.phase === "boss");
  return w;
}
/** Waits for the next open flap that hangs, and kicks it from outside the red floor. True when it folded. */
function foldOne(w: World): boolean {
  run(w, 40, {}, () => boss(w).act === "hang");
  if (boss(w).act !== "hang") return false;
  const p = boss(w).parts![boss(w).x.lift - 1].pos;
  put(active(w), p[0], p[2] + 5);
  run(w, 0.1);
  run(w, 2, (t) => ({ action: t < 0.1 }), () => boss(w).act === "fold");
  return boss(w).act === "fold";
}

test("stage by stage: two, three and three flaps to fold, then he is a parcel. In the last one a wing is in from the start", () => {
  for (const [stage, open] of [[1, 2], [2, 3], [3, 3]] as const) {
    const w = fight(stage);
    assert.equal(KEYS.filter((k) => boss(w).x[k]).length, stage === 3 ? 1 : 0);
    for (let i = 0; i < open; i++) assert.ok(foldOne(w), `stage ${stage}, flap ${i + 1}`);
    run(w, 4, {}, () => boss(w).act === "dizzy");
    assert.equal(boss(w).act, "dizzy", `stage ${stage}`);
  }
});

test("a folded flap stays in for a calm player, and jumps open for one who hammers", () => {
  for (const hammers of [false, true]) {
    const w = fight(2);
    assert.ok(foldOne(w));
    const flap = boss(w).x.lift;
    const key = KEYS[flap - 1];
    let opened = false;
    for (let i = 0; i < 60 * 60 && !opened; i++) {
      w.cheek.vain = hammers ? 9 : 0;
      step(w, { move: [0, 0], action: false, swap: false, camera: 0 });
      opened = !boss(w).x[key];
    }
    assert.equal(opened, hammers);
  }
});

test("sprinkles hold a flap shut, but not for whoever only hammers", () => {
  for (const vain of [0, 9]) {
    const w = fight(2);
    run(w, 40, {}, () => boss(w).act === "hang");
    const flap = boss(w).x.lift;
    const p = boss(w).parts![flap - 1].pos;
    w.cheek.vain = vain;
    assert.ok(w.boss!.bomb(w, p[0], p[2], 2.4, -1 - flap));
    assert.equal(boss(w).x[KEYS[flap - 1]], 1);
    assert.equal(boss(w).x[`glue${flap}`], vain ? 0 : 1);
  }
});

test("he can be beaten with any team, and not by whoever only presses", () => {
  const play = (who: string, more = {}) => {
    const w = createWorld(setup({ world: "origami", seed: 2, pals: 42, from: { wave: 3, bossStage: 1 }, ...more }));
    const p = PLAYERS[who](2);
    const c = createCamera();
    while (w.state.time < 500 && w.state.phase !== "won" && w.state.phase !== "lost") step(w, p(w.state, c(w.state)));
    return w.state.phase;
  };
  assert.equal(play("average", { team: ["sock", "ghost", "word", "robot", "octopus"] }), "won");
  assert.equal(play("average"), "won");
  for (const who of ["holder", "masher", "tapper", "circler", "none"]) assert.notEqual(play(who, { from: { wave: 3, bossStage: 3 } }), "won", who);
});
