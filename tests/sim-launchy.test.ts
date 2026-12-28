import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { active, setAct, type World } from "../src/sim/world.ts";
import { launchy as signs } from "../src/ui/bosses/launchy.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

function start(bossStage: 1 | 2 | 3): World {
  const w = createWorld(setup({ world: "rocketyard", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 15, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function near(w: World, i: number, gap = 0.58): void {
  const [x, , z] = w.state.boss!.parts![i].pos;
  put(active(w), x, z + gap);
  run(w, 0.08);
}
function grab(w: World): void {
  step(w, input({ grab: true }));
  step(w, input());
}
function take(w: World, i: number): void {
  near(w, i);
  assert.equal(w.state.grabTarget, -2 - i);
  grab(w);
  assert.equal(w.state.boss!.x.hand, i);
}
function stack(w: World): void {
  near(w, 3);
  assert.equal(w.state.grabTarget, -5);
  grab(w);
  run(w, 0.62);
}
function consoleAtZero(w: World): void {
  near(w, 5);
  assert.equal(w.state.boss!.act, "count");
  run(w, 2.45);
  assert.equal(w.state.boss!.act, "zero");
}

test("the harmless short introduction demonstrates a real lift and stack", () => {
  const w = createWorld(setup({ world: "rocketyard", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let duration = 0;
  for (let i = 0; i < 900 && w.state.phase !== "boss"; i++) {
    step(w, input());
    if (w.state.phase === "bossIntro") duration += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  assert.equal(w.state.phase, "boss");
  assert.ok(seen.has("lift") && seen.has("stack"), [...seen].join());
  assert.ok(duration < 6.1, String(duration));
  assert.equal(w.state.boss!.x.built, 0);
});
test("the hero carries a stage during movement and drops a wrong stage safely", () => {
  const w = start(1), b = w.state.boss!;
  take(w, 2);
  const at = [...b.parts![2].pos];
  run(w, 0.3, { move: [1, 0], grab: true });
  assert.ok(b.parts![2].pos[0] > at[0] + 0.3);
  assert.equal(w.state.grabTarget, null);
  near(w, 3);
  grab(w);
  assert.equal(b.x.built, 0);
  assert.equal(b.x.hand, -1);
  assert.equal(b.parts![2].act, "loose");
  assert.ok(b.x.error > 0);
  take(w, 0);
  stack(w);
  assert.equal(b.stage, 2);
  assert.equal(b.x.built, 1);
  assert.deepEqual(b.parts![0].pos, [0, 0.42, -1]);
});
test("the missing bolt unlocks only after the middle stage and latches without losing the stack", () => {
  const w = start(2), b = w.state.boss!;
  near(w, 4);
  assert.equal(w.state.grabTarget, null);
  assert.equal(b.parts![4].act, "off");
  take(w, 1);
  stack(w);
  assert.equal(b.x.built, 2);
  assert.equal(b.stage, 2);
  assert.equal(b.parts![4].act, "loose");
  take(w, 2);
  stack(w);
  assert.equal(b.x.built, 2);
  assert.equal(b.parts![2].act, "loose");
  take(w, 4);
  stack(w);
  assert.equal(b.stage, 3);
  assert.equal(b.x.bolt, 1);
  assert.equal(b.parts![4].act, "locked");
  assert.deepEqual(b.parts!.slice(0, 2).map((p) => p.pos[1]), [0.42, 1.76]);
});
test("switching heroes releases cargo where it was carried", () => {
  const w = start(1), b = w.state.boss!;
  take(w, 0);
  const u = active(w);
  put(u, -4, 2);
  run(w, 0.08);
  step(w, input({ swap: true }));
  assert.notEqual(active(w).id, u.id);
  assert.equal(b.x.hand, -1);
  assert.equal(b.parts![0].act, "loose");
  assert.ok(Math.hypot(b.parts![0].pos[0] - u.pos[0], b.parts![0].pos[2] - u.pos[2]) < 1);
});
test("the button waits for green, early taps do not erase the build, and green lasts", () => {
  const w = start(3), b = w.state.boss!;
  near(w, 5);
  assert.equal(w.state.grabTarget, null);
  take(w, 2);
  stack(w);
  near(w, 5);
  assert.equal(b.act, "count");
  assert.equal(b.x.tick, 3);
  assert.equal(w.state.hint, "launchy-console");
  grab(w);
  assert.equal(b.act, "count");
  assert.ok(b.x.early > 0);
  assert.equal(b.x.built, 3);
  run(w, 4.6);
  assert.equal(b.act, "zero");
  assert.equal(b.x.tick, 0);
  assert.equal(w.state.hint, "launchy-zero");
  run(w, 4.35);
  assert.equal(b.act, "count");
  assert.equal(b.x.built, 3);
  run(w, 2.34);
  assert.equal(b.act, "zero");
  grab(w);
  assert.equal(b.act, "ignite");
});
test("one continuous launch keeps all stage joints aligned until separation and restores catch", () => {
  const w = start(3), b = w.state.boss!;
  take(w, 2);
  stack(w);
  consoleAtZero(w);
  grab(w);
  run(w, 1.42);
  assert.equal(b.act, "ascent");
  assert.ok(b.pos[1] > 6);
  for (const [i, y] of [0.42, 1.76, 2.92].entries()) {
    const p = b.parts![i];
    assert.equal(p.act, "attached");
    assert.ok(Math.abs(b.pos[1] - p.pos[1] - (3.84 - y)) < 1e-9);
  }
  run(w, 0.98);
  assert.equal(b.act, "chute");
  assert.ok(b.pos[1] > 16);
  assert.ok(b.parts!.slice(0, 3).every((p) => p.act === "peel"));
  run(w, 3.68);
  assert.equal(b.act, "dizzy");
  assert.equal(b.pos[1], 0);
  assert.ok(b.parts!.slice(0, 3).every((p) => p.act === "spent"));
  put(active(w), b.pos[0], b.pos[2] + 0.45);
  run(w, 0.08);
  grab(w);
  assert.equal(b.act, "carried");
});
test("the hero actually lifts off and the landing pulse scatters nearby crooks", () => {
  const w = stage(0, 15, { team: ["launchy", "sprinkle", "lamine", "word", "pitch"] });
  const hero = active(w), initialY = hero.pos[1];
  const c0 = crook(w, "shield", 0, 10), c1 = crook(w, "shield", 1.68, 10), far = crook(w, "shield", 4.5, 10);
  for (const c of [c0, c1, far]) setAct(c, "rest", 99);
  step(w, input({ action: true }));
  let top = 0, crookTop = 0;
  const phases = new Set<string>();
  const log = run(w, 1.55, () => {
    top = Math.max(top, hero.pos[1]);
    crookTop = Math.max(crookTop, c1.pos[1]);
    for (const shot of w.state.powers ?? []) phases.add(shot.act);
    return {};
  });
  assert.deepEqual([...phases], ["prime", "boost", "land", "fade"]);
  assert.ok(top - initialY > 1.55 && hero.pos[2] < 11);
  assert.ok(crookTop > 0.8);
  assert.equal(c0.act, "dizzy");
  assert.equal(c1.act, "dizzy");
  assert.equal(far.act, "rest");
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 2));
});
test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
