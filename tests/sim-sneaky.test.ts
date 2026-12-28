import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, V3 } from "../src/contract.ts";
import { matchingTrail, readEnough, SNEAKY_STEPS, sneakyBarrel, sneakyPrint } from "../src/sim/bosses/sneaky.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { dirX, dirZ, headingOf } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { sneaky as signs } from "../src/ui/bosses/sneaky.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const world = { world: "cluetown" } as const;
const start = (bossStage: 1 | 2 | 3 = 1, seed = 7) => {
  const w = createWorld(setup({ ...world, seed, pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const said = (l: ReturnType<typeof run>, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);
const place = (w: World, p: V3) => put(active(w), p[0], p[2]);
const marks = (b: Boss, i: number) => b.x["seen" + i];
const walk = (w: World, p: V3, margin = 0.22) => {
  const a = active(w);
  if (flatDist(a.pos, p) <= margin) return input();
  return input({ move: [0, 0.92], camera: headingOf(p[0] - a.pos[0], p[2] - a.pos[2]) });
};
const detective = (w: World) => {
  const b = w.state.boss!;
  if (b.act === "dizzy") return walk(w, b.pos);
  if (b.act !== "trail") return input();
  if (!b.x.read) return walk(w, b.parts![0].pos);
  const i = matchingTrail(b);
  for (let j = 0; j < SNEAKY_STEPS && !readEnough(b, i); j++) {
    const p = sneakyPrint(b, i, j);
    if (p.act === "fresh") return walk(w, p.pos);
  }
  return walk(w, sneakyBarrel(b, i).pos);
};

test("the partner reads and samples the first prints, and the show gives no game credit", () => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 10, {}, () => w.state.phase === "boss");
  assert.ok(said(log, "clue"));
  assert.ok(said(log, "trace"));
  assert.ok(!said(log, "peek"));
  const b = w.state.boss!;
  assert.equal(b.x.demo, 0);
  assert.equal(b.x.read, 0);
  assert.equal(marks(b, 0), 0);
  assert.equal(marks(b, 1), 0);
});

test("the clue never supplies an arrow to the correct branch or barrel", () => {
  const w = start(), b = w.state.boss!;
  step(w, input());
  assert.equal(w.boss!.hint(w)?.hint, "sneaky-clue");
  assert.deepEqual(w.boss!.hint(w)?.at, b.parts![0].pos);
  place(w, b.parts![0].pos);
  step(w, input());
  assert.equal(w.boss!.hint(w)?.hint, "sneaky-compare");
  assert.equal(w.boss!.hint(w)?.at, null);
  const i = matchingTrail(b);
  assert.ok(!readEnough(b, i));
  place(w, sneakyBarrel(b, i).pos);
  const review = run(w, 0.14);
  assert.ok(said(review, "review"));
  assert.equal(w.boss!.hint(w)?.hint, "sneaky-review");
  assert.deepEqual(w.boss!.hint(w)?.at, b.parts![0].pos);
  assert.equal(sneakyBarrel(b, i).act, "shut");
});

test("a wrong barrel pops a moving toy and clears only its own prints", () => {
  const w = start(1), b = w.state.boss!, right = matchingTrail(b), wrong = 1 - right;
  const p = sneakyBarrel(b, wrong), original = [...p.pos] as V3, toy = b.parts![27 + wrong];
  place(w, p.pos);
  const first = run(w, 0.22);
  assert.ok(said(first, "wrong") && said(first, "clear"));
  assert.equal(b.x.eliminated, 1 << wrong);
  assert.equal(p.act, "wrong");
  assert.ok(toy.pos[1] > 1);
  run(w, 0.55);
  assert.equal(p.act, "rolling");
  assert.ok(flatDist(p.pos, original) > 0.28);
  assert.equal(sneakyPrint(b, wrong, 0).act, "cleared");
  assert.equal(sneakyPrint(b, right, 0).act, "fresh");
  run(w, 0.94);
  assert.equal(p.act, "off");
  assert.equal(toy.act, "off");
  assert.equal(b.stage, 1);
});

test("a lucky barrel choice cannot skip the early and late prints", () => {
  const w = start(), b = w.state.boss!, i = matchingTrail(b), p = sneakyBarrel(b, i);
  place(w, sneakyPrint(b, i, 5).pos);
  run(w, 0.13);
  assert.equal(readEnough(b, i), false);
  place(w, p.pos);
  run(w, 0.42, { action: true, grab: true });
  assert.equal(p.act, "shut");
  place(w, sneakyPrint(b, i, 1).pos);
  step(w, input());
  assert.ok(readEnough(b, i));
  place(w, p.pos);
  assert.ok(said(run(w, 0.15), "peek"));
});

test("the second trails cross, match by boot size and go on beyond the puddle", () => {
  const w = start(2), b = w.state.boss!, i = matchingTrail(b), decoy = 1 - i;
  assert.equal(b.x.signShape, 2);
  assert.equal(b.x["shape" + decoy], b.x.signShape);
  assert.ok(b.x["size" + decoy] < b.x.signSize);
  assert.ok(Math.sign(sneakyPrint(b, i, 0).pos[0]) !== Math.sign(sneakyBarrel(b, i).pos[0]));
  const washed = Array.from({ length: 7 }, (_, n) => sneakyPrint(b, i, n)).find((p) => p.act === "washed");
  assert.ok(washed);
  place(w, washed.pos);
  run(w, 0.15);
  assert.equal(washed.act, "washed");
  const log = run(w, 33, () => detective(w), () => b.stage === 3);
  assert.ok(said(log, "peek") && said(log, "found"));
});

test("the finale matches the backwards bird, not the same-size forward bird or the paw", () => {
  const b = start(3).state.boss!, i = matchingTrail(b);
  assert.equal(b.x.signShape, 1);
  assert.equal(b.x.signBack, 1);
  const forward = [0, 1, 2].find((j) => b.x["shape" + j] === 1 && j !== i)!;
  assert.equal(b.x["size" + forward], b.x.signSize);
  assert.equal(b.x["back" + forward], 0);
  const toe = sneakyPrint(b, i, 5), next = sneakyPrint(b, i, 6).pos;
  const along = (next[0] - toe.pos[0]) * dirX(toe.heading) + (next[2] - toe.pos[2]) * dirZ(toe.heading);
  assert.ok(along < -0.7);
  assert.ok([0, 1, 2].some((j) => b.x["shape" + j] === 0 && j !== i));
});

test("Pete actually faces backwards as he escapes the last barrel", () => {
  const w = start(3), b = w.state.boss!;
  run(w, 34, () => detective(w), () => b.act === "scurry");
  assert.equal(b.act, "scurry");
  const before = [...b.pos] as V3;
  run(w, 0.25);
  const forward = (b.pos[0] - before[0]) * dirX(b.heading) + (b.pos[2] - before[2]) * dirZ(b.heading);
  assert.ok(forward < -0.5);
});
test("the first correct trail changes across seeds, and later acts change the printed clue", () => {
  const w0 = start(1, 6), w1 = start(1, 7);
  assert.notEqual(matchingTrail(w0.state.boss!), matchingTrail(w1.state.boss!));
  assert.deepEqual([start(1).state.boss!.x.signShape, start(2).state.boss!.x.signShape, start(3).state.boss!.x.signShape], [0, 2, 1]);
});

test("every checkpoint can be solved by physically following the matching clue", () => {
  for (const from of [1, 2, 3] as const) {
    const w = start(from), b = w.state.boss!;
    const log = run(w, 61, () => detective(w), () => b.act === "dizzy");
    assert.equal(log.all.filter(({ e }) => e.type === "boss" && e.what === "found").length, 4 - from);
    assert.equal(b.act, "dizzy");
    run(w, 10, () => detective(w), () => flatDist(active(w).pos, b.pos) < 0.8);
    run(w, 0.22, { grab: true });
    assert.equal(b.act, "carried");
  }
});

test("an idle active hero and button presses cannot reveal the correct barrel", () => {
  const w = start(3), b = w.state.boss!;
  const p = sneakyBarrel(b, matchingTrail(b));
  place(w, p.pos);
  const log = run(w, 45, (t) => ({ action: t % 0.2 < 0.05, grab: t % 0.37 < 0.06 }));
  assert.ok(!said(log, "peek"));
  assert.equal(b.act, "trail");
  assert.equal(p.act, "shut");
});

test("pausing on a wave stamp lights it and catches a crook within the lamp", () => {
  const w = stage(0, 15, world), p = w.state.idea!.parts![0];
  const c = crook(w, "shield", p.pos[0] + 0.61, p.pos[2] - 0.27);
  setAct(c, "rest", 99);
  run(w, 1.3);
  place(w, p.pos);
  const log = run(w, 0.2);
  assert.ok(said(log, "light") && said(log, "caught"));
  assert.equal(c.act, "dizzy");
  assert.equal(p.act, "spent");
  place(w, [0, 0, 15]);
  run(w, 5.3);
  assert.equal(p.act, "ready");
});

test("the flashlight freezes crooks within its cone and leaves one outside it standing", () => {
  const w = stage(0, 13, { ...world, team: ["sneaky", "lamine", "sprinkle"], joined: ["sneaky"] });
  const inCone = [[0, 9], [-1.9, 8], [1.37, 7.2]].map(([x, z]) => crook(w, "shield", x, z));
  const flank = crook(w, "shield", 5, 8);
  for (const c of [...inCone, flank]) setAct(c, "rest", 99);
  run(w, 0.05);
  assert.equal(w.state.button, "power");
  run(w, 0.16, { action: true });
  const shot = w.state.powers![0];
  assert.equal(shot.act, "shine");
  assert.equal(shot.units?.length, 3);
  assert.ok(inCone.every((c) => c.act === "stuck"));
  assert.equal(flank.act, "rest");
  run(w, 0.57);
  assert.equal(shot.act, "fade");
  assert.ok(inCone.every((c) => c.act === "dizzy"));
  run(w, 0.28);
  assert.deepEqual(w.state.powers, []);
});

test("Sneaky Pete's signs each have at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
