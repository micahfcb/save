import assert from "node:assert/strict";
import { test } from "node:test";
import type { WorldId } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { hyp } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { active, input, put, run, setup, units } from "./help/sim.ts";

/** Inside means: nearer to its middle than this. */
const DEEP = 0.8;

for (const world of ["painting", "comic", "popup", "tin", "felt", "mosaic", "chalk", "origami", "crayon"] as WorldId[]) test(`${world}: nobody stays inside a solid boss for longer than 0.3 seconds`, () => {
  for (let seed = 1; seed <= 24; seed++) {
    const stage = ((seed % 3) + 1) as 1 | 2 | 3;
    const w = createWorld(setup({ world, seed, pals: 10, from: { wave: 3, bossStage: stage } }));
    const s = w.state;
    const play = PLAYERS[seed % 2 ? "beginner" : "planner"](seed);
    const camera = createCamera();
    const inside = new Map<number, number>();
    for (let i = 0; i < 60 * 70 && s.phase !== "won" && s.phase !== "lost"; i++) {
      step(w, play(s, camera(s)));
      if (!s.boss) continue;
      const bulks = w.boss!.bulks(w);
      for (const u of units(w)) {
        const held = u.act === "carried" || u.act === "flying" || u.act === "jailed" || u.act === "catchAndSlam";
        const deep = !held && bulks.some((b) => hyp(u.pos[0] - b.x, u.pos[2] - b.z) < DEEP);
        inside.set(u.id, deep ? (inside.get(u.id) ?? 0) + 1 : 0);
        assert.ok(inside.get(u.id)! <= 18, `seed ${seed}, ${s.time.toFixed(1)} s: ${u.kind} ${u.act} in ${s.boss.act}`);
      }
    }
  }
});

test("whoever is under the word slides out to the front, in small steps", () => {
  const w = createWorld(setup({ world: "comic", from: { wave: 3, bossStage: 1 } }));
  while (w.state.phase !== "boss") step(w, input());
  const b = w.state.boss!;
  b.act = "rest";
  b.t = 0;
  b.dur = 9;
  const o = b.parts![1];
  const a = put(active(w), o.pos[0], o.pos[2]);
  let x = a.pos[0];
  let z = a.pos[2];
  run(w, 0.25, () => {
    const d = hyp(a.pos[0] - x, a.pos[2] - z);
    assert.ok(d < 0.4, `a step of ${d.toFixed(2)} m`);
    x = a.pos[0];
    z = a.pos[2];
    return {};
  });
  const front = (a.pos[0] - o.pos[0]) * Math.sin(b.heading) - (a.pos[2] - o.pos[2]) * Math.cos(b.heading);
  assert.ok(front > 1.4 && front < 1.8, `${front.toFixed(2)} m before him`);
});
