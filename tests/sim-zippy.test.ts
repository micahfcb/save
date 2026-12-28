import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { zipGoal } from "../src/sim/bosses/zippy.ts";
import { setAct, type World } from "../src/sim/world.ts";
import { ZIP_TRACKS, zipNear, zipPose } from "../src/sim/zip-route.ts";
import { zippy as signs } from "../src/ui/bosses/zippy.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";
import type { Input, V3 } from "../src/contract.ts";

const make = (bossStage: 1 | 2 | 3) => createWorld(setup({ world: "zipperland", pals: 5, from: { wave: 3, bossStage } }));
const boss = (w: World) => w.state.boss!;
const heard = (l: Log, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(i: 1 | 2 | 3): World {
  const w = make(i);
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function grab(w: World, i: number): void {
  const p = boss(w).parts![i];
  put(active(w), p.pos[0], p.pos[2] + 0.55);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -2 - i);
  const l = run(w, 0.29, (t) => ({ grab: t < 0.06 }));
  assert.ok(heard(l, "latch"));
  assert.equal(boss(w).x.at, i);
  assert.equal(active(w).carries, undefined);
}
function toward(w: World, p: V3): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2];
  const d = Math.hypot(x, z);
  return { move: d > 0.2 ? [x * 0.82 / d, -z * 0.82 / d] : [0, 0] };
}
function follow(w: World, stop: () => boolean, t = 12): Log {
  return run(w, t, () => toward(w, zipGoal(boss(w))), stop);
}

test("the helper projects a corner and preserves local path distance", () => {
  for (let i = 0; i < ZIP_TRACKS.length; i++) {
    const r = ZIP_TRACKS[i], s = r.length * 0.55, p = zipPose(i, s).pos;
    assert.ok(Math.abs(zipNear(i, p, s - 2, s + 2).along - s) < 0.001);
    assert.ok(zipNear(i, p, 0, s - 2).away > 0.5);
  }
});

test("the short intro shows the partner pulling the seam in safety", () => {
  const w = make(1);
  run(w, 4, {}, () => w.state.phase === "bossIntro");
  const l = run(w, 6.05, {}, () => {
    assert.equal(w.state.warnings.length, 0);
    return w.state.phase === "boss";
  });
  assert.equal(w.state.phase, "boss");
  for (const e of ["latch", "glide", "shut"]) assert.ok(heard(l, e), e);
  assert.equal(boss(w).x.z0, 0);
});

test("tap Grab and follow the forgiving turn, then the seam clears the round directly", () => {
  const w = start(1), b = boss(w);
  grab(w, 0);
  const moved = run(w, 11, () => {
    const next = zipGoal(b);
    next[0] += b.x.s < 6 ? 0.68 : -0.5;
    return toward(w, next);
  }, () => b.act === "sealed");
  assert.ok(heard(moved, "shut"));
  assert.equal(b.x.z0, 1);
  assert.ok(!moved.kick && !moved.ballHit);
  run(w, 1.1);
  assert.equal(b.stage, 2);
});

test("a forked tooth stops an advancing slider until it is backed up", () => {
  const w = start(2), b = boss(w), s = ZIP_TRACKS[1].jam!;
  grab(w, 1);
  const l = follow(w, () => b.x.jam === 1);
  assert.ok(heard(l, "jam"));
  assert.equal(b.parts![4].act, "jam");
  const stopped = b.x.z1;
  const ahead = zipPose(1, s + 1.9).pos;
  run(w, 1.45, () => toward(w, ahead));
  assert.equal(b.x.jam, 1);
  assert.equal(b.x.z1, stopped);
  assert.equal(b.x.back, 0);
  const back = follow(w, () => b.x.jam === 0, 3);
  assert.ok(heard(back, "free"));
  assert.ok(b.x.z1 < stopped);
  assert.equal(b.parts![4].act, "straight");
  const finish = follow(w, () => b.act === "sealed");
  assert.ok(heard(finish, "shut"));
  run(w, 1);
  assert.equal(b.stage, 3);
});

test("pausing keeps the zipper and walking away leaves the slider at its progress", () => {
  const w = start(1), b = boss(w);
  grab(w, 0);
  follow(w, () => b.x.z0 > 0.28);
  run(w, 0.15);
  const progress = b.x.z0;
  run(w, 3);
  assert.equal(b.x.z0, progress);
  assert.equal(b.x.at, 0);
  run(w, 2, { move: [-1, 0] }, () => b.x.at < 0);
  assert.equal(b.x.at, -1);
  assert.equal(b.x.z0, progress);
  grab(w, 0);
  const l = follow(w, () => b.act === "sealed");
  assert.ok(heard(l, "shut"));
});

test("both last zips can be closed in either order, and a locked seam cannot reopen", () => {
  for (const first of [2, 3]) {
    const w = start(3), b = boss(w), second = first === 2 ? 3 : 2;
    grab(w, first);
    assert.ok(heard(follow(w, () => b.act === "sealed"), "shut"));
    run(w, 1.05);
    assert.equal(b.parts![first].act, "closed");
    assert.equal(b.parts![second].act, "ready");
    grab(w, second);
    follow(w, () => b.x.s > 3);
    run(w, 2, { move: [second === 2 ? -1 : 1, 0] }, () => b.x.at < 0);
    assert.equal(b.x.at, -1);
    const before = b.x["z" + second];
    const open = run(w, 5);
    assert.ok(heard(open, "reopen"));
    assert.ok(b.x["z" + second] < before);
    assert.equal(b.x["z" + first], 1);
    grab(w, second);
    assert.ok(heard(follow(w, () => b.act === "sealed"), "shut"));
    const done = run(w, 1.1);
    assert.ok(heard(done, "full"));
    assert.equal(b.act, "dizzy");
    const p = active(w);
    put(p, b.pos[0], b.pos[2] + 1);
    run(w, 0.05);
    assert.equal(w.state.grabTarget, -1);
  }
});

test("the hero bag zips around a group then leaves them dizzy", () => {
  const w = stage(0, 12, { team: ["zippy", "lamine", "sprinkle", "ghost", "robot"] });
  const row = [-2.2, 0, 2.2].map((x) => crook(w, "shield", x, x ? 9.4 : 10));
  for (const c of row) setAct(c, "rest", 30);
  run(w, 0.05);
  step(w, input({ action: true, move: [0, 0.3] }));
  run(w, 0.7, {}, () => w.state.powers?.[0]?.act === "zip");
  assert.equal(w.state.powers?.[0]?.act, "zip");
  assert.equal(w.state.powers?.[0]?.units?.length, 3);
  assert.ok(row.every((u) => u.act === "stuck"));
  run(w, 0.9);
  assert.ok(row.every((u) => u.act === "dizzy"));
  assert.equal(w.state.powers?.length, 0);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
