import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { frankLength, frankSample } from "../src/sim/bosses/frank-rail.ts";
import { active, setAct, type World } from "../src/sim/world.ts";
import { frank as signs } from "../src/ui/bosses/frank.ts";
import { FRANK_BUNS, FRANK_START } from "../src/worlds/grillpark.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

function start(bossStage: 1 | 2 | 3): World {
  const w = createWorld(setup({ world: "grillpark", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 15, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function stand(w: World, i: number): void {
  const [x, , z] = w.state.boss!.parts![i].pos;
  put(active(w), x, z);
  run(w, 0.09);
}
function launch(w: World): void {
  stand(w, 0);
  assert.equal(w.state.boss!.act, "squirt");
}
test("the harmless short introduction demonstrates sauce, slide and bun fit", () => {
  const w = createWorld(setup({ world: "grillpark", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let duration = 0;
  for (let i = 0; i < 900 && w.state.phase !== "boss"; i++) {
    step(w, input());
    if (w.state.phase === "bossIntro") duration += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  assert.equal(w.state.phase, "boss");
  assert.ok(["squirt", "launch", "fit"].every((e) => seen.has(e)), [...seen].join());
  assert.ok(duration < 6.1, String(duration));
});
test("a bottle paints without firing, then Frank follows precisely that curve", () => {
  const w = start(2), b = w.state.boss!;
  stand(w, 2);
  assert.equal(b.x.route, 1);
  assert.ok(b.x.ink > 0 && b.x.ink < 1);
  run(w, 0.48);
  assert.equal(b.x.ink, 1);
  assert.equal(b.act, "wait");
  launch(w);
  run(w, 1.27);
  assert.equal(b.act, "slide");
  assert.deepEqual(b.pos, frankSample(b.x.route, b.x.travel));
  assert.ok(Math.abs(b.pos[0]) > 0.4);
  assert.equal(frankLength(1), b.x.length);
  run(w, 2.4);
  assert.equal(b.stage, 3);
});
test("the short bun leaves a harmless misfit and the next line can fix it", () => {
  const w = start(2), b = w.state.boss!;
  stand(w, 1);
  launch(w);
  run(w, 3.8, {}, () => b.act === "misfit");
  assert.equal(b.act, "misfit");
  assert.equal(b.stage, 2);
  assert.equal(b.parts![6].act, "misfit");
  run(w, 1.8);
  assert.equal(b.act, "wait");
  assert.equal(b.x.route, 0);
  assert.deepEqual(b.pos, FRANK_START);
  stand(w, 2);
  launch(w);
  run(w, 3.6);
  assert.equal(b.stage, 3);
});
test("the actual onion interrupts the nose, and changing one bend keeps the entry rail", () => {
  const w = start(3), b = w.state.boss!;
  stand(w, 2);
  launch(w);
  run(w, 3.25, {}, () => b.act === "bump");
  assert.equal(b.act, "bump");
  assert.ok(b.x.travel < b.x.length - 4);
  run(w, 1.2);
  assert.equal(b.act, "wait");
  assert.equal(b.x.route, 1);
  stand(w, 3);
  assert.equal(b.x.route, 2);
  assert.ok(b.x.ink > 0.2 && b.x.ink < 0.7);
  assert.deepEqual(frankSample(1, 2), frankSample(2, 2));
  assert.equal(b.x.onion, 0);
  launch(w);
  run(w, 3.9);
  assert.equal(b.act, "dizzy");
  assert.deepEqual(b.pos, FRANK_BUNS[0]);
});
test("rolling the onion aside leaves the original route and opens the standard catch", () => {
  const w = start(3), b = w.state.boss!;
  stand(w, 2);
  const a = [...b.parts![4].pos];
  stand(w, 4);
  assert.equal(b.x.onion, 1);
  run(w, 0.8);
  assert.equal(b.parts![4].act, "aside");
  assert.ok(b.parts![4].pos[0] > a[0] + 2);
  assert.equal(b.x.route, 1);
  launch(w);
  run(w, 3.48);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 0.55);
  run(w, 0.08);
  step(w, input({ grab: true }));
  assert.equal(b.act, "carried");
});
test("the mustard power follows a curved rail and carries crooks along it", () => {
  const w = stage(0, 15, { team: ["frank", "sprinkle", "lamine", "word", "pitch"] });
  const a = crook(w, "shield", 0, 12), b = crook(w, "shield", 0.62, 9.8), far = crook(w, "shield", 3.6, 12);
  for (const c of [a, b, far]) setAct(c, "rest", 99);
  step(w, input({ action: true }));
  const phases = new Set<string>();
  let bend = 0;
  const log = run(w, 1.58, () => {
    for (const s of w.state.powers ?? []) {
      phases.add(s.act);
      bend = Math.max(bend, Math.abs(s.pos[0]));
    }
    return {};
  });
  assert.deepEqual([...phases], ["squirt", "slick", "fade"]);
  assert.ok(bend > 0.55 && a.pos[2] < 11.65);
  assert.equal(a.act, "dizzy");
  assert.equal(b.act, "dizzy");
  assert.equal(far.act, "rest");
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 2));
});
test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
