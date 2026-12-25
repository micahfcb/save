import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf, wrap } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play, type Run } from "../src/sim/players/run.ts";
import { ATTACK } from "../src/sim/tuning.ts";
import { active, input, put, setup, units } from "./help/sim.ts";

test("attacks of round 1 begin outside 5 m, in view, and one after the other", () => {
  const seen = { starts: 0, twice: 0, pals: 0 };
  for (let seed = 1; seed <= 16; seed++) {
    const w = createWorld(setup({ seed, first: true, from: { wave: 2 + (seed % 2) } }));
    const hand = PLAYERS.beginner(seed);
    const camera = createCamera();
    let first = true;
    for (let i = 0; i < 60 * 70 && w.state.phase !== "release"; i++) {
      const old = new Set(w.state.warnings.map((d) => d.id));
      const c = camera(w.state);
      step(w, hand(w.state, c));
      const s = w.state;
      const late = s.wave === 3 && s.phaseT > ATTACK.late;
      if (s.phase === "wave") assert.ok(s.warnings.length <= (late ? 2 : 1), `seed ${seed}, wave ${s.wave}, ${s.phaseT.toFixed(1)} s: ${s.warnings.length} at once`);
      for (const u of units(w)) {
        if (!(u.act === "windup" || u.act === "turned") || old.has(u.mind.mark) || u.t > 0.02 || u.dur === 0 || u.mind.mark === 0) continue;
        if (!s.warnings.some((d) => d.id === u.mind.mark)) continue;
        const prey = w.byId.get(u.mind.prey)!;
        seen.starts++;
        if (prey.id !== s.active && prey.id !== s.partner) seen.pals++;
        assert.ok(Math.hypot(prey.pos[0] - u.pos[0], prey.pos[2] - u.pos[2]) > 4.9, "starts outside 5 m");
        const off = Math.abs(wrap(headingOf(u.pos[0] - prey.pos[0], u.pos[2] - prey.pos[2]) - c));
        if (first && u.kind === "grabber") {
          first = false;
          assert.ok(u.dur >= 2.3, "the first wind-up of the game is slow");
          assert.ok(off < 0.7, "and right before the camera");
        }
      }
    }
  }
  assert.ok(seen.starts > 60, `${seen.starts} attacks`);
  assert.ok(seen.pals / seen.starts < 0.25, `${seen.pals} of ${seen.starts} at pals`);
});

test("standing still is no shelter, also not right before the jail", () => {
  for (const [x, z, camera] of [[0, -9.5, 0], [0, -9.5, Math.PI], [0, 14, 0]]) {
    for (const first of [true, false]) {
      let turned = 0;
      let latest = 0;
      for (let seed = 1; seed <= 10; seed++) {
        const w = createWorld(setup({ seed, first, from: { wave: 2 } }));
        while (w.state.phase !== "wave") step(w, input({ camera }));
        put(active(w), x, z);
        let hit = 60;
        for (let i = 0; i < 60 * 60 && w.state.phase === "wave"; i++) {
          step(w, input({ camera }));
          for (const e of w.state.events) {
            if (e.type === "turned") turned++;
            if (e.type === "squashed") hit = Math.min(hit, i / 60);
          }
        }
        latest = Math.max(latest, hit);
      }
      assert.ok(turned >= 10, `at ${x}, ${z}, camera ${camera.toFixed(1)}, first ${first}: ${turned} turned in 10 runs`);
      assert.ok(latest < 25, `first hit after ${latest.toFixed(0)} s`);
    }
  }
});

test("a beginner of round 1 is seldom caught, meets one danger at a time, and his marked kicks hit", () => {
  const runs: Run[] = [];
  for (let seed = 1; seed <= 20; seed++) runs.push(play(setup({ seed, first: true }), "beginner", 420));
  const mean = (f: (r: Run) => number) => runs.reduce((a, r) => a + f(r), 0) / runs.length;
  const turned = [0, 1, 2, 3].map((i) => mean((r) => r.turned[i] ?? 0));
  assert.ok(turned[0] === 0 && turned[1] <= 2 && turned[2] <= 3 && turned[3] <= 2.6, `turned ${turned}`);
  assert.ok(mean((r) => r.turnedMe) <= 1.6, "the played one");
  assert.ok(mean((r) => r.crowded / r.play) < 0.08, "two warnings at once");
  assert.ok(mean((r) => r.landed / r.marked) > 0.75, "marked kicks");
});

test("no knot: pals keep away from the played hero and from his line to the target", () => {
  let steps = 0;
  let close = 0;
  let inLine = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const w = createWorld(setup({ seed, from: { wave: 3 } }));
    const hand = PLAYERS.average(seed);
    const camera = createCamera();
    for (let i = 0; i < 60 * 40 && w.state.phase !== "release"; i++) {
      step(w, hand(w.state, camera(w.state)));
      if (w.state.phase !== "wave") continue;
      const a = active(w);
      const c = w.state.target === null ? undefined : w.byId.get(w.state.target);
      steps++;
      const pals = units(w).filter((u) => u.kind === "pal" && u !== a && u.act !== "turned" && u.id !== w.state.partner && u.act !== "catchAndSlam");
      if (pals.some((p) => Math.hypot(p.pos[0] - a.pos[0], p.pos[2] - a.pos[2]) < 1.5)) close++;
      if (c && pals.some((p) => {
        const x = c.pos[0] - a.pos[0];
        const z = c.pos[2] - a.pos[2];
        const l = Math.hypot(x, z);
        const along = ((p.pos[0] - a.pos[0]) * x + (p.pos[2] - a.pos[2]) * z) / l;
        return along > 0.5 && along < l - 1 && Math.abs((p.pos[0] - a.pos[0]) * -z + (p.pos[2] - a.pos[2]) * x) / l < 0.7;
      })) inLine++;
    }
  }
  assert.ok(close / steps < 0.12, `a pal within 1.5 m in ${((close / steps) * 100).toFixed(0)}% of the time`);
  assert.ok(inLine / steps < 0.08, `a pal in the line in ${((inLine / steps) * 100).toFixed(0)}% of the time`);
});
