import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { SALLY_CROSSING, SALLY_TREES, sallyMouth } from "../src/sim/bosses/sally.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { sally as scarf } from "../src/sim/powers/sally.ts";
import { active, flatDist, partnerOf, type World } from "../src/sim/world.ts";
import { sally as signs } from "../src/ui/bosses/sally.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "junglevine", pals: 5 } as const;
const theBoss = (w: World) => w.state.boss!;
const event = (w: World, what: string) => w.state.events.some((e) => e.type === "boss" && e.what === what);

function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ ...LEVEL, losses, from: { wave: 3, bossStage } }));
  run(w, 13, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function walkToward(w: World, p: V3, near = 0.23): Partial<Input> {
  const u = active(w), x = p[0] - u.pos[0], z = p[2] - u.pos[2], d = Math.hypot(x, z);
  if (d < near) return {};
  const speed = Math.min(1, d / 0.79);
  return { move: [x * speed / d, -z * speed / d] };
}

function walkTo(w: World, p: V3): void {
  run(w, 6, () => walkToward(w, p), () => flatDist(active(w).pos, p) < 0.27);
  assert.ok(flatDist(active(w).pos, p) < 0.27, `unreachable ${p}; at ${active(w).pos}`);
}

function guided(w: World, until: () => boolean, seconds = 32): void {
  const b = theBoss(w);
  run(w, seconds, () => {
    const guide = b.parts![2];
    return ["slack", "off"].includes(guide.act) ? {} : walkToward(w, guide.pos);
  }, until);
  assert.ok(until(), `stage ${b.stage}, ${b.act}, progress ${b.x.progress}`);
}

function circle(w: World, tree: number, sign: number, begin = 1, end = 9): void {
  const [x, , z] = SALLY_TREES[tree];
  const phase = tree ? Math.PI : 0;
  for (let i = begin; i <= end; i++) {
    const a = phase + sign * i * (2 * Math.PI / 9);
    walkTo(w, [x + 3.6 * Math.cos(a), 0, z + 3.6 * Math.sin(a)]);
  }
}

test("the partner demonstrates a true loop and bite, then play starts with no credit", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  let demoBite = false;
  for (let i = 0; i < 650 && w.state.phase !== "boss"; i++) {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) {
      assert.equal(w.state.boss.x.actor, partnerOf(w)?.id);
      assert.equal(w.state.boss.x.loops, 0);
      demoBite ||= event(w, "bite");
    }
  }
  assert.equal(w.state.phase, "boss");
  assert.equal(demoBite, true);
  assert.equal(theBoss(w).x.loops, 0);
  assert.equal(theBoss(w).x.armed, 0);
});

test("the scarf samples the hero's actual detour instead of drawing a prescribed circle", () => {
  const w = start(1), b = theBoss(w);
  walkTo(w, SALLY_CROSSING);
  walkTo(w, [-1.7, 0, 1.5]);
  walkTo(w, [-4.6, 0, 2.65]);
  run(w, 0.7);
  assert.ok(b.parts!.slice(3).some((p) => flatDist(p.pos, [-1.7, 0, 1.5]) < 0.7));
  assert.ok(flatDist(b.pos, active(w).pos) < 0.35);
  assert.equal(b.parts![3].act, "head");
  assert.equal(b.parts!.at(-1)?.act, "tail");
  assert.equal(b.x.loops, 0);
});

test("the first tree can be looped either way, but the mouth must actually reach the tail", () => {
  for (const dir of [-1, 1]) {
    const w = start(1), b = theBoss(w);
    walkTo(w, SALLY_CROSSING);
    circle(w, 0, dir, 1, 7);
    assert.equal(b.x.loops, 0);
    circle(w, 0, dir, 8, 9);
    if (b.act !== "bite") walkTo(w, b.parts!.at(-1)!.pos);
    if (b.act !== "bite") run(w, 0.48, {}, () => b.act === "bite");
    assert.equal(b.act, "bite", `direction ${dir}`);
    assert.equal(b.x.dir, dir);
    assert.equal(b.x.loops, 1);
    const [x, y, z] = sallyMouth(b), [tx, ty, tz] = b.parts!.at(-1)!.pos;
    assert.ok(Math.hypot(x - tx, y - ty, z - tz) <= 0.14);
  }
});

test("going halfway and reversing, waiting, and pressing buttons cannot tie a loop", () => {
  const w = start(1), b = theBoss(w);
  walkTo(w, SALLY_CROSSING);
  circle(w, 0, 1, 1, 4);
  for (const n of [4, 3, 2, 1, 0]) circle(w, 0, 1, n, n);
  assert.ok(b.x.progress < 0.7);
  run(w, 13, (t) => ({ action: t % 0.4 > 0.2, grab: t % 0.3 < 0.15 }));
  assert.equal(b.x.loops, 0);
  assert.equal(b.act, "follow");
});

test("the raised tail needs real slack and waiting lowers it", () => {
  const w = start(2), b = theBoss(w);
  guided(w, () => b.act === "snag");
  run(w, 0.46, { move: [1, 0] });
  assert.equal(b.act, "snag");
  assert.ok(b.x.raised > 0.85);
  assert.ok(b.parts!.at(-1)!.pos[1] > 1.45);
  run(w, 1.1, {}, () => event(w, "slack"));
  assert.equal(b.act, "follow");
  assert.ok(b.x.slack >= 0.87);
  guided(w, () => b.act === "bite");
  assert.ok(b.x.raised < 0.14);
});

test("a wrong-way second loop keeps the first but cannot make a bite", () => {
  const w = start(3), b = theBoss(w);
  guided(w, () => b.act === "snag");
  assert.equal(b.x.laps, 1);
  const second = b.x.tree, opposite = b.x.dir;
  run(w, 1);
  circle(w, second, -opposite);
  assert.equal(b.x.laps, 1);
  assert.equal(b.x.loops, 2);
  assert.equal(b.parts![0].act, "loop");
  assert.ok(b.x.progress < 0.96);
  assert.notEqual(b.act, "bite");
  guided(w, () => b.act === "bite", 38);
  assert.equal(b.x.laps, 2);
});

test("two opposite earned loops preserve a continuous, bounded scarf and end in a lift", () => {
  const w = start(3), b = theBoss(w);
  guided(w, () => b.act === "snag");
  assert.equal(b.x.tree, 1);
  assert.equal(b.parts![0].act, "loop");
  guided(w, () => b.act === "bite");
  assert.equal(b.x.loops, 3);
  assert.equal(b.x.laps, 2);
  assert.ok(b.parts!.length > 26 && b.parts!.length <= 51);
  const points = b.parts!.slice(3);
  assert.ok(points.some((p) => p.pos[0] < -5));
  assert.ok(points.some((p) => p.pos[0] > 5));
  assert.ok(points.slice(1).every((p, i) => flatDist(p.pos, points[i].pos) <= 1.28));
  run(w, 1.5);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 0.78);
  step(w, input());
  run(w, 0.95, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("the checkpoint after a loss restores stage credit and remains solvable", () => {
  const w = start(2, 3), b = theBoss(w);
  assert.equal(b.x.loops, 1);
  guided(w, () => b.act === "bite");
  assert.equal(b.x.loops, 2);
});

test("wave vines only catch a crook after the player steps near", () => {
  const w = stage(1, 12, LEVEL), vine = w.state.idea!.parts![0];
  const bad = crook(w, "sneak", 13, 6);
  run(w, 1.25);
  put(bad, vine.pos[0], vine.pos[2]);
  step(w, input());
  assert.equal(vine.act, "loose");
  assert.equal(w.state.idea!.x.caught, 0);
  put(active(w), vine.pos[0] + 0.92, vine.pos[2]);
  put(bad, vine.pos[0], vine.pos[2] - 0.2);
  step(w, input());
  assert.equal(vine.act, "spent");
  assert.equal(w.state.idea!.x.caught, 1);
  assert.ok(event(w, "caught"));
});

test("three physical ribbons start at the hero, travel, and wind around three separate crooks", () => {
  const w = stage(0, 7, { ...LEVEL, team: ["sally", "lamine"] });
  const hero = active(w), targets = [crook(w, "sneak", -2.9, 2.9), crook(w, "shield", 0, 2.8), crook(w, "sneak", 3.1, 3.1)];
  const use = { by: hero.id, kind: "sally" as const, hits: 0, shots: 0 };
  const points = targets.map((u) => [...u.pos] as V3);
  scarf.start(w, hero, use, targets[1]);
  assert.equal(use.shots, 3);
  assert.ok(w.state.powers!.every((p) => p.act === "cast" && flatDist(p.pos, hero.pos) < 0.03));
  run(w, 0.48, () => {
    for (let i = 0; i < targets.length; i++) put(targets[i], points[i][0], points[i][2]);
    return {};
  });
  assert.equal(use.hits, 3);
  assert.deepEqual(w.state.powers!.map((p) => p.units![0]).sort(), targets.map((u) => u.id).sort());
  assert.ok(w.state.powers!.every((p) => p.act === "coil" && flatDist(p.pos, w.byId.get(p.units![0])!.pos) <= 1.05));
});

test("every Sally hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
