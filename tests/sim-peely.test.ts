import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { setAct, type World } from "../src/sim/world.ts";
import { peely as signs } from "../src/ui/bosses/peely.ts";
import { PEELY_PAGES } from "../src/worlds/stickerbook.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3) => createWorld(setup({ world: "stickerbook", pals: 5, from: { wave: 3, bossStage } }));
const boss = (w: World) => w.state.boss!;
const saw = (l: Log, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(n: 1 | 2 | 3): World {
  const w = make(n);
  run(w, 9, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function grabTab(w: World, corner: number): Log {
  const p = boss(w).parts![corner];
  put(active(w), p.pos[0], p.pos[2] + 0.8).heading = 0;
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -2 - corner);
  const l = run(w, 0.25, (t) => ({ grab: t < 0.06 }));
  assert.equal(boss(w).act, "pulling");
  assert.equal(boss(w).x.corner, corner);
  assert.equal(active(w).carries, undefined);
  return l;
}
function pullBack(w: World): Log {
  const l = run(w, 2.5, { move: [0.25, -0.85] }, () => boss(w).act === "peel-off");
  assert.equal(boss(w).act, "peel-off");
  assert.ok(saw(l, "peel"));
  return l;
}

test("the short show safely demonstrates a latch and peel", () => {
  const w = make(1);
  run(w, 4, {}, () => w.state.phase === "bossIntro");
  const l = run(w, 6.05, {}, () => {
    assert.equal(w.state.warnings.length, 0);
    return w.state.phase === "boss";
  });
  assert.equal(w.state.phase, "boss");
  assert.ok(saw(l, "latch"));
  assert.ok(saw(l, "stretch"));
  assert.ok(saw(l, "peel"));
  assert.equal(boss(w).stage, 1);
  assert.equal(boss(w).parts![0].act, "loose");
});

test("tap once, pause while peeled partway, and walk diagonally back to clear the round", () => {
  const w = start(1), b = boss(w);
  assert.deepEqual(b.pos, PEELY_PAGES[0]);
  assert.ok(saw(grabTab(w, 0), "latch"));
  const l = run(w, 0.5, { move: [0.15, -0.66] });
  assert.ok(saw(l, "stretch"));
  assert.ok(b.x.peel > 0 && b.x.peel < 1);
  assert.ok(Math.cos(active(w).heading) > 0.7, "the hero keeps facing the sticker while backing away");
  const progress = b.x.peel;
  run(w, 6);
  assert.equal(w.state.warnings.length, 0);
  assert.equal(b.act, "pulling");
  assert.ok(b.x.peel >= progress && b.x.peel < 1);
  assert.ok(!saw(pullBack(w), "stretch"));
  run(w, 2);
  assert.equal(b.stage, 2);
  assert.deepEqual(b.pos, PEELY_PAGES[1]);
  assert.deepEqual(b.parts!.map((p) => p.act), ["sealed", "loose"]);
});

test("the final page needs both corners in either order and no attack to finish", () => {
  for (const first of [0, 1]) {
    const w = start(3), b = boss(w);
    grabTab(w, first);
    pullBack(w);
    run(w, 1.1);
    assert.equal(b.act, "ready");
    assert.equal(b.parts![first].act, "peeled");
    assert.equal(b.parts![1 - first].act, "loose");
    grabTab(w, 1 - first);
    pullBack(w);
    const l = run(w, 1.1);
    assert.equal(b.act, "dizzy");
    assert.ok(saw(l, "full"));
    assert.ok(!l.ballHit);
  }
});

test("a sideways tug and attacks do not pull the sticker", () => {
  const w = start(1), b = boss(w);
  const p = b.parts![1];
  put(active(w), p.pos[0], p.pos[2] + 0.8);
  run(w, 0.25, { grab: true, action: true });
  assert.equal(b.act, "ready");
  grabTab(w, 0);
  const l = run(w, 1.5, { move: [-0.8, 0], action: true });
  assert.equal(b.stage, 1);
  assert.ok(!saw(l, "peel"));
  assert.equal(b.parts![0].act, "loose");
});

test("a latch cancels the snap warning", () => {
  const w = start(2);
  run(w, 9, {}, () => boss(w).act === "warn");
  assert.equal(w.state.warnings.length, 1);
  assert.ok(w.state.warnings[0].dur >= 1.4);
  grabTab(w, 1);
  assert.equal(w.state.warnings.length, 0);
  assert.ok(!saw(pullBack(w), "snap"));
});

test("power sticks only one crook to the floor and reports a single hit", () => {
  const w = stage(0, 12, { team: ["peely", "lamine", "sprinkle", "ghost", "robot"] });
  const front = crook(w, "shield", 0, 9.6), behind = crook(w, "shield", 0, 7.5);
  setAct(front, "rest", 30);
  setAct(behind, "rest", 30);
  run(w, 0.06);
  assert.equal(w.state.target, front.id);
  const l = run(w, 0.7, { action: true });
  assert.equal(front.act, "dizzy");
  assert.equal(behind.act, "rest");
  assert.deepEqual(w.state.powers?.[0].units, [front.id]);
  assert.equal(l.all.filter(({ e }) => e.type === "power" && e.what === "hit").length, 1);
  run(w, 0.65);
  assert.equal(w.state.powers?.length, 0);
});

test("a missed sticker waits on the floor for the first crook to cross it", () => {
  const w = stage(0, 12, { team: ["peely", "lamine", "sprinkle", "ghost", "robot"] });
  const c = crook(w, "shield", 0, 8.1);
  setAct(c, "rest", 30);
  run(w, 0.06);
  step(w, input({ action: true }));
  put(c, 4, 8.1);
  run(w, 0.65);
  const shot = w.state.powers?.[0];
  assert.equal(shot?.act, "stick");
  assert.equal(shot?.units, undefined);
  put(c, shot.pos[0], shot.pos[2]);
  const l = run(w, 0.15);
  assert.equal(c.act, "dizzy");
  assert.equal(l.all.filter(({ e }) => e.type === "power" && e.what === "hit").length, 1);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
