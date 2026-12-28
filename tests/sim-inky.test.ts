import assert from "node:assert/strict";
import { test } from "node:test";
import { nextDot } from "../src/sim/bosses/inky-dots.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { usePower } from "../src/sim/powers/index.ts";
import { addUnit, active, at, type World } from "../src/sim/world.ts";
import { input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3) => {
  const w = createWorld(setup({ world: "penland", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const land = (w: World, pos: readonly number[]) => {
  put(active(w), pos[0], pos[2]);
  step(w, input());
};

test("the harmless show draws a complete example", () => {
  const w = createWorld(setup({ world: "penland", from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  for (let i = 0; i < 60 * 9 && w.state.phase !== "boss"; i++) {
    step(w, input());
    if (w.state.boss) seen.add(w.state.boss.act);
    assert.equal(w.state.warnings.length, 0);
  }
  assert.equal(w.state.phase, "boss");
  for (const act of ["enter", "draw", "cast", "stuck"]) assert.ok(seen.has(act), act);
  assert.equal(w.state.boss!.x.draw, 0);
});

test("ordered dots form three pictures and make Inky vulnerable", () => {
  const w = start(1), b = w.state.boss!;
  for (const [i, count] of [4, 5, 6].entries()) {
    assert.equal(b.stage, i + 1);
    assert.equal(b.x.shape, i);
    assert.equal(b.parts!.length, count);
    assert.equal(w.boss!.bomb(w, b.pos[0], b.pos[2], 3), false);
    land(w, b.parts!.at(-1)!.pos);
    assert.equal(b.x.draw, 0);
    const shifted = at(b.parts![2].pos);
    let n = 0;
    while (nextDot(b) && n++ < count + 3) land(w, nextDot(b)!.pos);
    assert.equal(b.x.draw, count);
    assert.ok(b.parts!.every((dot) => dot.act === "lit"));
    if (i === 1) {
      assert.equal(b.x.shift, 2);
      assert.notDeepEqual(b.parts![2].pos, shifted);
    }
    if (i === 2) {
      assert.equal(b.x.wipe, 3);
      assert.equal(n, count + 2);
    }
    assert.equal(b.act, "cast");
    assert.equal(w.boss!.bomb(w, b.pos[0], b.pos[2], 3), false);
    run(w, 2, {}, () => b.act === "stuck");
    assert.equal(String(b.act), "stuck");
    assert.equal(w.boss!.bomb(w, b.pos[0], b.pos[2], 3), true);
    run(w, 1.2);
  }
  assert.equal(b.act, "dizzy");
  assert.equal(w.boss!.grab(b.pos[0], b.pos[2] + 3, 4, w), -1);
});

test("a missed strike preserves progress and announces its target", () => {
  const w = start(1), b = w.state.boss!;
  land(w, nextDot(b)!.pos);
  const next = nextDot(b);
  const warned = run(w, 9, {}, () => b.act === "strike");
  assert.ok(warned.all.some(({ e }) => e.type === "boss" && e.what === "warn"));
  assert.equal(w.state.warnings.length, 1);
  land(w, [9, 0, 9]);
  run(w, 3, {}, () => b.act === "draw");
  assert.equal(w.state.warnings.length, 0);
  assert.equal(b.x.draw, 1);
  assert.equal(nextDot(b), next);
});

test("the wave drawing dazzles nearby crooks once", () => {
  const w = stage(1, 8, { world: "penland" });
  const idea = w.state.idea!, final = idea.parts!.at(-1)!.pos;
  run(w, 1.25);
  for (const dot of idea.parts!.slice(0, -1)) land(w, dot.pos);
  const c = addUnit(w, "crook", "grabber", final[0] + 1.8, 0, final[2]);
  land(w, final);
  assert.equal(c.act, "dizzy");
  assert.equal(idea.x.done, 1);
  assert.ok(idea.x.flash > 0);
  land(w, final);
  assert.equal(idea.x.done, 1);
});

test("the ink ring snares no more than three crooks, even behind a lid", () => {
  const w = stage(0, 7, { world: "penland", team: ["inky", "sprinkle"] });
  const hero = active(w);
  const targeted = addUnit(w, "crook", "shield", 0, 0, 2.2);
  const group = [targeted, addUnit(w, "crook", "sneak", -1.2, 0, 2.2), addUnit(w, "crook", "sneak", 1.2, 0, 2.2), addUnit(w, "crook", "sneak", 0, 0, 0.9)];
  w.state.target = targeted.id;
  usePower(w, hero);
  const log = run(w, 1.1);
  assert.equal(group.filter((c) => c.act === "dizzy").length, 3);
  assert.equal(targeted.act, "dizzy");
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "hit" && e.hits === 3));
});
