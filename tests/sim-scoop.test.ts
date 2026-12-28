import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { traceSun } from "../src/sim/sunbeam.ts";
import { setAct, type World } from "../src/sim/world.ts";
import { scoop as signs } from "../src/ui/bosses/scoop.ts";
import { SCOOP_STANDS, SUN_MIRRORS } from "../src/worlds/sundae.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3) => createWorld(setup({ world: "sundae", pals: 5, from: { wave: 3, bossStage } }));
const boss = (w: World) => w.state.boss!;
const heard = (l: Log, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(i: 1 | 2 | 3): World {
  const w = make(i);
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function click(w: World, i: number): Log {
  const p = SUN_MIRRORS[i];
  put(active(w), p[0], p[2] + 0.85).heading = 0;
  run(w, 0.04);
  assert.equal(w.state.grabTarget, -2 - i);
  const l = run(w, 0.28, (t) => ({ grab: t < 0.06 }));
  assert.ok(heard(l, "mirror"));
  return l;
}

test("the beam reflects through every correct mirror and shows a different miss", () => {
  for (const stage of [1, 2, 3]) {
    const aimed = traceSun(stage, [1, 1, 1], SCOOP_STANDS[stage - 1]);
    assert.deepEqual(aimed.mirrors, Array.from({ length: stage }, (_, i) => i));
    assert.equal(aimed.hit, true);
    assert.ok(aimed.points.every((p) => p[1] === 1.65));
    for (let m = 0; m < stage; m++) {
      const angles = [1, 1, 1];
      angles[m] = 0;
      const miss = traceSun(stage, angles, SCOOP_STANDS[stage - 1]);
      angles[m] = 2;
      const other = traceSun(stage, angles, SCOOP_STANDS[stage - 1]);
      assert.equal(miss.hit, false);
      assert.equal(other.hit, false);
      assert.notDeepEqual(miss.points.at(-1), other.points.at(-1));
      assert.equal(miss.points.length, m + 3);
      for (let i = 0; i <= m + 1; i++) assert.ok(Math.hypot(...miss.points[i].map((v, axis) => v - aimed.points[i][axis])) < 1e-8);
    }
  }
});

test("the cloud shadow shortens the same beam before the mirror", () => {
  const shadow = traceSun(3, [1, 1, 1], SCOOP_STANDS[2], [-8.3, 5.9, 6]);
  assert.equal(shadow.shadow, true);
  assert.equal(shadow.hit, false);
  assert.deepEqual(shadow.mirrors, []);
  assert.ok(shadow.points[1][0] < -8.3);
  assert.equal(traceSun(3, [1, 1, 1], SCOOP_STANDS[2], [-8.3, 5.9, 2]).hit, true);
});

test("a short harmless opening shows a mirror turning and the scoop melting", () => {
  const w = make(1);
  run(w, 4, {}, () => w.state.phase === "bossIntro");
  const l = run(w, 6.05, {}, () => {
    assert.equal(w.state.warnings.length, 0);
    return w.state.phase === "boss";
  });
  assert.equal(w.state.phase, "boss");
  assert.ok(heard(l, "mirror"));
  assert.ok(heard(l, "melt"));
  assert.equal(boss(w).stage, 1);
  assert.equal(boss(w).x.melted, 0);
});

test("the first reflected hit melts directly and the aimed mirror stays fixed", () => {
  const w = start(1), b = boss(w);
  run(w, 0.05);
  const miss = b.parts![5].pos;
  assert.equal(b.x.a0, 0);
  assert.ok(heard(click(w, 0), "melt"));
  assert.equal(b.act, "melt");
  assert.notDeepEqual(b.parts![5].pos, miss);
  assert.equal(b.x.a0, 1);
  run(w, 2.7);
  assert.equal(b.stage, 2);
  assert.equal(b.x.a0, 1);
  assert.equal(b.x.melted, 1);
  assert.equal(b.x.aim, 1);
});

test("turns made in shadow stay set and the beam resumes by itself", () => {
  const w = start(2), b = boss(w);
  const l = run(w, 3, {}, () => b.x.shade === 1);
  assert.ok(heard(l, "cloud-in"));
  assert.ok(heard(l, "shadow"));
  click(w, 1);
  assert.equal(b.x.a1, 0);
  assert.ok(!heard(click(w, 1), "melt"));
  assert.equal(b.x.a1, 1);
  assert.equal(b.x.shade, 1);
  assert.ok(b.parts![4].pos[0] <= -8.3);
  const melt = run(w, 4, {}, () => b.act === "melt");
  assert.ok(heard(melt, "melt"));
  assert.equal(b.x.a0, 1);
  assert.equal(b.x.a1, 1);
  assert.equal(b.x.shade, 0);
});

test("one crook moves one mirror, completed scoops and other mirrors stay put", () => {
  const w = start(3), b = boss(w);
  const l = run(w, 5, {}, () => b.x.a0 === 0);
  assert.ok(heard(l, "sneak"));
  assert.ok(heard(l, "flip"));
  assert.equal(b.x.a1, 1);
  assert.equal(b.x.a2, 2);
  assert.equal(b.x.melted, 2);
  click(w, 0);
  click(w, 2);
  click(w, 2);
  const win = run(w, 6, {}, () => b.act === "dizzy");
  assert.ok(heard(win, "full"));
  assert.equal(b.x.melted, 3);
  assert.equal(b.act, "dizzy");
  assert.ok(!win.ballHit);
});

test("a crook crossing wave ice slides along his approach and leaves tracks", () => {
  const w = stage(0, 13, { world: "sundae" });
  const patch = w.state.idea?.parts?.[0];
  assert.ok(patch);
  const c = crook(w, "shield", patch.pos[0], patch.pos[2]);
  setAct(c, "rest", 30);
  c.heading = Math.PI / 2;
  w.state.phaseT = 1.3;
  const l = run(w, 0.5);
  assert.ok(heard(l, "slide"));
  assert.equal(patch.act, "tracked");
  assert.equal(c.act, "dizzy");
  assert.ok(c.pos[0] > patch.pos[0] + 0.7);
});

test("a launched patch knocks the crook down and slides him away", () => {
  const w = stage(0, 12, { team: ["scoop", "lamine", "sprinkle", "ghost", "robot"] });
  const c = crook(w, "shield", 0, 9.3);
  setAct(c, "rest", 30);
  run(w, 0.05);
  assert.equal(w.state.target, c.id);
  const l = run(w, 0.85, (t) => ({ action: t < 0.05 }));
  assert.equal(c.act, "dizzy");
  assert.ok(c.pos[2] < 8.7);
  assert.equal(l.all.filter(({ e }) => e.type === "power" && e.what === "hit").length, 1);
  run(w, 0.9);
  assert.equal(w.state.powers?.length, 0);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
