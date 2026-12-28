import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { dirX, dirZ } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { active, setAct, type World } from "../src/sim/world.ts";
import { bella as signs } from "../src/ui/bosses/bella.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, seed = 7) => {
  const w = createWorld(setup({ world: "robotworks", seed, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const boss = (w: World) => w.state.boss!;
const parts = (w: World, id: string) => boss(w).parts!.filter((p) => p.id === id);
const tap = (w: World, row: number) => {
  const { pos } = parts(w, "lever")[row];
  put(active(w), pos[0], pos[2] + .6);
  step(w, input({ action: true }));
  run(w, .34);
};
const solve = (w: World) => {
  for (const [i, lever] of parts(w, "lever").entries()) if (lever.act === "wrong") tap(w, i);
};

test("the intro runs a real sample without packing Bella or awarding progress", () => {
  const w = createWorld(setup({ world: "robotworks", from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 10, {}, () => w.state.phase === "boss");
  assert.ok(log.all.some(({ e }) => e.type === "boss" && e.what === "reject"));
  assert.ok(log.all.every(({ e }) => e.type !== "boss" || (e.what !== "seat" && e.what !== "full")));
  assert.equal(boss(w).x.packed, 0);
  assert.equal(w.state.warnings.length, 0);
});

test("the belt carries a stationary hero in its direction without solving a switch", () => {
  const w = start(1), b = boss(w), entry = parts(w, "belt")[0];
  const hero = put(active(w), entry.pos[0], entry.pos[2]), z = hero.pos[2];
  run(w, .6);
  assert.ok(hero.pos[2] < z - .55);
  assert.equal(b.x.ride, 0);
  assert.equal(parts(w, "lever")[0].act, "wrong");
  assert.equal(b.x.packed, 0);
});

test("the local kick turns a lever once and the parcel takes its branch", () => {
  const w = start(1), b = boss(w), lever = parts(w, "lever")[0];
  const original = lever.heading;
  step(w, input({ action: true }));
  assert.equal(lever.heading, original);
  run(w, .04);
  put(active(w), lever.pos[0], lever.pos[2] + .6);
  run(w, .75, { action: true });
  assert.equal(lever.act, "right");
  assert.notEqual(Math.sign(lever.heading), Math.sign(original));
  assert.equal(parts(w, "parcel")[0].act, "test");
  run(w, 12, {}, () => parts(w, "parcel")[0].act === "done");
  assert.equal(parts(w, "parcel")[0].act, "done");
  assert.equal(b.act, "ride");
  assert.equal(b.x.packed, 0);
});

test("a route to the second wrong bin waits and retries without resetting the first switch", () => {
  const w = start(2), b = boss(w);
  tap(w, 0);
  const fail = run(w, 12, {}, () => b.x.reject === 1);
  assert.ok(fail.all.some(({ e }) => e.type === "boss" && e.what === "reject"));
  assert.deepEqual(parts(w, "lever").map((p) => p.act), ["right", "wrong"]);
  const rejected = [...parts(w, "parcel")[0].pos];
  run(w, 1.8);
  assert.deepEqual(parts(w, "parcel")[0].pos, rejected);
  tap(w, 1);
  run(w, 15, {}, () => b.act === "pack");
  assert.equal(b.act, "pack");
  assert.equal(b.x.passed, 2);
  assert.deepEqual(parts(w, "lever").map((p) => p.act), ["right", "right"]);
});

test("the last outbound routes cross, and only a carried ribbon sends Bella to her box", () => {
  const w = start(3), b = boss(w), crossing = parts(w, "cross");
  assert.equal(crossing.length, 2);
  assert.equal(crossing[0].pos[0] * crossing[1].pos[0] < 0, true);
  assert.equal(crossing[0].pos[2], crossing[1].pos[2]);
  assert.notEqual(crossing[0].pos[1], crossing[1].pos[1]);
  assert.ok(dirX(crossing[0].heading) * dirX(crossing[1].heading) < -.5);
  solve(w);
  run(w, 18, {}, () => b.act === "ribbon");
  assert.equal(b.act, "ribbon");
  const spool = parts(w, "ribbon")[0];
  const u = put(active(w), b.pos[0], b.pos[2] + .75);
  run(w, .45, { grab: true });
  assert.equal(spool.act, "loose");
  assert.equal(b.x.ribbon, 0);
  run(w, .06);
  put(u, spool.pos[0], spool.pos[2] + .5);
  run(w, .35, { grab: true });
  assert.equal(spool.act, "held");
  assert.equal(u.carries, undefined);
  run(w, .12);
  put(u, b.pos[0], b.pos[2] + .65);
  run(w, .35, { grab: true });
  assert.equal(spool.act, "fed");
  assert.equal(b.act, "ride");
  const finish = run(w, 15, {}, () => b.act === "dizzy");
  assert.equal(b.act, "dizzy");
  assert.equal(parts(w, "box")[0].act, "closed");
  assert.equal(b.x.packed, 3);
  assert.ok(finish.all.some(({ e }) => e.type === "boss" && e.what === "bow"));
});

test("a warm-up conveyor pulls a pursuer to the end after the hero steps on", () => {
  const w = stage(0, 12, { world: "robotworks" });
  const belt = w.state.idea!.parts!.find((p) => p.id === "belt")!;
  run(w, 1.3);
  assert.equal(belt.act, "idle");
  const fx = dirX(belt.heading), fz = dirZ(belt.heading);
  put(active(w), belt.pos[0], belt.pos[2] + .8);
  run(w, .17, { move: [0, 1] });
  assert.equal(belt.act, "run");
  const c = crook(w, "shield", belt.pos[0] - fx, belt.pos[2] - fz);
  setAct(c, "rest", 99);
  const z = c.pos[2];
  const log = run(w, 1.1, {}, () => c.act === "dizzy");
  assert.equal(c.act, "dizzy");
  assert.ok(c.pos[2] < z - 2);
  assert.ok(log.all.some(({ e }) => e.type === "boss" && e.what === "caught"));
});

test("the hero belt pulls three crooks closer before they are dizzy", () => {
  const w = stage(0, 7, { team: ["bella", "lamine", "sprinkle"], joined: ["bella"] });
  const c = [4.25, 2.1, -.15, -2.2].map((z, i) => {
    const target = crook(w, "shield", (i % 2) * .18, z);
    setAct(target, "rest", 99);
    return target;
  });
  const before = c.map((u) => u.pos[2]);
  run(w, .08);
  assert.equal(w.state.button, "power");
  const tractor = [...active(w).pos], phases = new Set<string>();
  const log = run(w, 1.65, (t) => {
    const shot = w.state.powers![0];
    if (shot) {
      assert.ok(shot.span !== undefined && shot.span >= 0);
      assert.ok(Math.abs(shot.pos[0] - dirX(shot.heading) * shot.span - tractor[0]) < .001);
      assert.ok(Math.abs(shot.pos[2] - dirZ(shot.heading) * shot.span - tractor[2]) < .001);
      phases.add(shot.act);
    }
    return { action: t < .06 };
  });
  assert.ok(phases.has("belt") && phases.has("haul"));
  assert.equal(c.filter((u) => u.act === "dizzy").length, 3);
  assert.ok(c.slice(0, 3).every((u, i) => u.pos[2] > before[i] + 1));
  assert.equal(c[3].act, "rest");
  assert.equal(log.all.find(({ e }) => e.type === "power" && e.what === "end")?.e.type, "power");
});

test("twelve visual-only beginners clear the three stages without sign words", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = start(1, seed), bot = PLAYERS.beginner(seed), camera = createCamera();
    run(w, 115, () => bot({ ...w.state, hint: null, hintAt: null }, camera(w.state)), () => w.state.phase === "won");
    assert.equal(w.state.phase, "won", `seed ${seed}; ${boss(w).stage} ${boss(w).act}`);
  }
});

test("blind inputs do not win the full level or boss checkpoint", () => {
  for (const who of ["none", "masher", "holder", "tapper", "circler"]) {
    for (let seed = 1; seed <= 12; seed++) {
      const cfg = setup({ world: "robotworks", seed, losses: seed % 2 ? 0 : 3 });
      assert.notEqual(play(cfg, who, 200).end, "won", `${who} full seed ${seed}`);
      const r = play({ ...cfg, from: { wave: 3, bossStage: 1 } }, who, 200);
      assert.notEqual(r.end, "won", `${who} checkpoint seed ${seed}`);
    }
  }
});

test("Bella's signs use at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(/\s+/).length <= 4, h.line);
});
