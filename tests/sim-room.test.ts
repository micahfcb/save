import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, input, put, run, setup, stage, units } from "./help/sim.ts";

const tap = (t: number) => ({ action: t < 0.1 });

test("the pals keep out of the picture between the camera and the played hero, and do not stand on his toes", () => {
  let all = 0;
  let hidden = 0;
  let close = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const w = createWorld(setup({ world: "comic", round: 2, seed, pals: 42 }));
    const hand = PLAYERS.beginner(seed);
    const camera = createCamera();
    while (w.state.time < 200 && w.state.phase !== "bossIntro" && w.state.phase !== "lost") {
      const c = camera(w.state);
      step(w, hand(w.state, c));
      if (w.state.phase !== "wave") continue;
      const a = active(w);
      let hides = false;
      let near = false;
      for (const u of units(w)) {
        if (u.role !== "helper" || u === a || u.id === w.state.partner || u.act === "turned" || u.act === "carried" || u.act === "flying" || w.hauls.some((h) => h.pal === u.id)) continue;
        const x = u.pos[0] - a.pos[0];
        const z = u.pos[2] - a.pos[2];
        const back = z * Math.cos(c) - x * Math.sin(c);
        if (back > 0.4 && back < 4.5 && Math.abs(x * Math.cos(c) + z * Math.sin(c)) < 0.9) hides = true;
        if (Math.hypot(x, z) < 1.2) near = true;
      }
      all++;
      if (hides) hidden++;
      if (near) close++;
    }
  }
  assert.ok(all > 60000 / 2, `${all}`);
  assert.ok(hidden / all < 0.2, `hidden ${((100 * hidden) / all).toFixed(1)}% of the time`);
  assert.ok(close / all < 0.06, `closer than 1.2 m ${((100 * close) / all).toFixed(1)}% of the time`);
});

test("a pal behind the hero, as the camera looks, steps out to the side at once", () => {
  const w = stage(0, 6, { pals: 10 });
  const pal = units(w).find((u) => u.role === "helper" && u.id !== w.state.partner && u !== active(w))!;
  crook(w, "sneak", -14, -10, "dizzy");
  put(pal, 0.2, 8);
  run(w, 0.6);
  assert.ok(Math.abs(pal.pos[0] - active(w).pos[0]) > 1.1, `${pal.pos}`);
});

/** One kick at the lid, and the ball is back. */
function kick(w: World) {
  return run(w, 4, tap, (x) => x.state.ball.state === "ready" && x.state.events.some((e) => e.type === "ballBack"));
}
const blocks = (l: ReturnType<typeof run>) => l.all.some((x) => x.e.type === "ballBlocked" && x.e.why === "shield");
/** He stands before the hero again and looks at him. */
function face(w: World, c: ReturnType<typeof crook>) {
  put(active(w), -4, 12).heading = 0;
  put(c, -4, 7).heading = Math.PI;
}

test("a lid gets heavy: after four blocked kicks he rests, and the next kick gets him", () => {
  const w = stage(-4, 12);
  const c = crook(w, "shield", -4, 7);
  for (let i = 1; i <= 4; i++) {
    face(w, c);
    assert.notEqual(c.act, "rest", `kick ${i}`);
    assert.ok(blocks(run(w, 0.8, tap, (x) => x.state.events.some((e) => e.type === "ballBlocked"))), `kick ${i}`);
    if (i < 4) run(w, 4, {}, (x) => x.state.ball.state === "ready");
  }
  assert.equal(c.act, "rest");
  run(w, 4, {}, (x) => x.state.ball.state === "ready");
  assert.equal(c.act, "rest", "he still rests when the ball is back");
  kick(w);
  assert.equal(c.act, "dizzy");
});

test("the kick that brings the lid down gives the ball back at once, and one second later there is time for the next kick", () => {
  const w = stage(-4, 12);
  const c = crook(w, "shield", -4, 7);
  for (let i = 1; i <= 4; i++) {
    face(w, c);
    run(w, 0.8, tap, (x) => x.state.events.some((e) => e.type === "ballBlocked"));
    if (i < 4) run(w, 4, {}, (x) => x.state.ball.state === "ready");
  }
  assert.equal(c.act, "rest");
  run(w, 0.45);
  assert.equal(w.state.ball.state, "ready");
  // The blocked kicks have asked for another hero. Now the plain kick is right, and the hint is about him.
  assert.equal(w.state.hint, "kick");
  assert.deepEqual(w.state.hintAt, c.pos);
  assert.equal(w.state.target, c.id, "he has the mark");
  run(w, 0.55);
  run(w, 1, tap, () => c.act === "dizzy");
  assert.equal(c.act, "dizzy");
  run(w, 0.1);
  assert.notEqual(w.state.hint, "kick");
});

test("the lid comes up again after the rest, and he forgets kicks from long ago", () => {
  const w = stage(-4, 12);
  const c = crook(w, "shield", -4, 7);
  const block = () => {
    face(w, c);
    assert.ok(blocks(run(w, 0.8, tap, (x) => x.state.events.some((e) => e.type === "ballBlocked"))));
  };
  for (let i = 0; i < 3; i++) {
    block();
    run(w, 4, {}, (x) => x.state.ball.state === "ready");
  }
  c.mind.reach = 0.1;
  run(w, 0.5);
  for (let i = 0; i < 4; i++) {
    assert.notEqual(c.act, "rest", `kick ${i + 1} after the long pause`);
    block();
    if (i < 3) run(w, 4, {}, (x) => x.state.ball.state === "ready");
  }
  assert.equal(c.act, "rest");
  run(w, 3);
  assert.notEqual(c.act, "rest");
  block();
});
