import assert from "node:assert/strict";
import { test } from "node:test";
import type { TrailDot as Part, V3 } from "../src/contract.ts";
import { BOLT_CENTER as CENTER, spannerPoint } from "../src/sim/bosses/bolt.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { active, flatDist, setAct, type World } from "../src/sim/world.ts";
import { bolt as signs } from "../src/ui/bosses/bolt.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 = 1, seed = 7, losses = 0) => {
  const w = createWorld(setup({ world: "toolbox", seed, losses, from: { wave: 3, bossStage } }));
  run(w, 11, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find((p) => p.id === id)!;
const moveAround = (angle: number, dir: number): [number, number] => [Math.cos(angle) * dir, Math.sin(angle) * dir];
const angleOf = (p: V3) => Math.atan2(p[0] - CENTER[0], p[2] - CENTER[2]);
const look = (w: World, p: Part) => put(active(w), p.pos[0], p.pos[2] + .55);
const driver = (w: World, seed = 7) => {
  const hand = PLAYERS.average(seed), camera = createCamera();
  return () => hand(w.state, camera(w.state));
};
function grip(w: World): void {
  look(w, part(w, "grip"));
  run(w, .4, { grab: true }, () => boss(w).act === "turn");
  assert.equal(boss(w).act, "turn");
}
function useTool(w: World, id: "oil" | "washer", point: V3): void {
  const p = part(w, id);
  look(w, p);
  run(w, .5, { grab: true }, () => p.act === "held");
  assert.equal(p.act, "held");
  run(w, .12);
  put(active(w), point[0], point[2] + .62);
  run(w, .48, { grab: true }, () => p.act === "pour" || p.act === "seat");
  assert.ok(["pour", "seat"].includes(p.act));
}

test("the partner walks the real spanner before the fight and spends no round", () => {
  const w = createWorld(setup({ world: "toolbox", from: { wave: 3, bossStage: 1 } }));
  const demo = run(w, 11, {}, () => w.state.phase === "boss");
  const said = demo.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
  assert.ok(said.includes("grip"));
  assert.ok(said.includes("turn"));
  assert.ok(!said.includes("lube") && !said.includes("pop"));
  assert.equal(boss(w).x.rounds, 0);
  assert.equal(boss(w).x.turn, 0);
});

test("holding the spanner is not enough until the hero walks the marked direction", () => {
  const w = start(), b = boss(w), u = active(w);
  grip(w);
  run(w, .6, { grab: true });
  assert.equal(b.x.step, 0);
  assert.equal(b.x.turn, 0);
  const signed = b.x.dir, h = angleOf(u.pos);
  run(w, .44, { grab: true, move: moveAround(h, signed) });
  assert.ok(b.x.turn > .35);
  assert.ok(b.x.step > .35 && b.x.lift > 0);
  assert.ok(part(w, "grip").pos[0] > .8);
  assert.ok(Math.abs(part(w, "spanner").heading - (Math.PI - b.x.turn - b.x.zero)) < 1e-6);
});

test("taking the handle from its forward side still leaves a target far enough ahead", () => {
  const w = start(), b = boss(w), u = active(w);
  const from = spannerPoint(.292, 4.5, 0);
  put(u, from[0], from[2]);
  run(w, .35, { grab: true }, () => b.act === "turn");
  assert.equal(b.act, "turn");
  assert.ok(flatDist(u.pos, part(w, "guide").pos) > 1);
  run(w, 5, driver(w), () => b.act === "rise");
  assert.equal(b.act, "rise");
});

test("wrong-way steps and releasing preserve the useful amount already turned", () => {
  const w = start(), b = boss(w), u = active(w);
  grip(w);
  run(w, .45, { grab: true, move: moveAround(angleOf(u.pos), 1) });
  assert.ok(b.x.step > .30);
  run(w, .13, { grab: true });
  const keep = b.x.step;
  run(w, .24, { grab: true, move: moveAround(angleOf(u.pos), -1) });
  assert.equal(b.x.step, keep);
  run(w, .15);
  assert.equal(b.act, "align");
  assert.equal(b.x.step, keep);
  grip(w);
  run(w, .45, { grab: true, move: moveAround(angleOf(u.pos), 1) });
  assert.ok(b.x.step > keep + .30);
});

test("the rusty thread requires a carried oil can at its own port", () => {
  const w = start(2), b = boss(w), oil = part(w, "oil"), port = part(w, "port");
  const initial = b.x.turn;
  look(w, part(w, "grip"));
  run(w, .7, { grab: true, move: [1, 0] });
  assert.equal(b.act, "oil");
  assert.equal(b.x.turn, initial);
  run(w, .12);
  useTool(w, "oil", port.pos);
  assert.equal(oil.act, "pour");
  assert.equal(b.x.oiled, 0);
  const apply = run(w, .9);
  assert.equal(b.x.oiled, 1);
  assert.equal(b.act, "align");
  assert.equal(b.x.dir, -1);
  assert.ok(apply.all.some(({ e }) => e.type === "boss" && e.what === "lube"));
  grip(w);
  run(w, .5, { grab: true, move: moveAround(angleOf(active(w).pos), -1) });
  assert.ok(b.x.turn < initial - .30);
});

test("a seated washer preserves the exposed thread while the final arrow reverses", () => {
  const w = start(3), b = boss(w), hand = driver(w);
  run(w, 20, hand, () => b.act === "washer");
  assert.equal(b.act, "washer");
  const upper = b.x.turn, lift = b.x.lift;
  assert.ok(lift > .95);
  assert.equal(b.x.washer, 0);
  assert.equal(b.x.rounds, 2);
  useTool(w, "washer", part(w, "washer-seat").pos);
  assert.equal(b.x.washer, 0);
  assert.equal(b.x.turn, upper);
  const flip = run(w, .75);
  assert.equal(b.x.washer, 1);
  assert.equal(part(w, "washer").act, "seated");
  assert.equal(b.x.dir, -1);
  assert.equal(b.x.lift, lift);
  assert.ok(flip.all.some(({ e }) => e.type === "boss" && e.what === "reverse"));
  const end = run(w, 18, hand, () => b.act === "dizzy");
  assert.equal(b.act, "dizzy");
  assert.equal(b.x.rounds, 3);
  assert.ok(b.x.turn < upper - 3);
  assert.ok(end.all.some(({ e }) => e.type === "boss" && e.what === "pop"));
});

test("a warm-up handle moves with real footwork and catches a nearby crook", () => {
  const w = stage(0, 12, { world: "toolbox" }), idea = w.state.idea!;
  const handle = idea.parts!.find((p) => p.id === "grip")!, old = idea.x.turn;
  const mark = spannerPoint(old + .25, 2.9, 0);
  const c = crook(w, "shield", mark[0], mark[2]);
  setAct(c, "rest", 99);
  run(w, 1.12);
  assert.equal(idea.x.turn, old);
  put(active(w), handle.pos[0], handle.pos[2]);
  const walk = run(w, 1.2, () => ({ move: moveAround(angleOf(active(w).pos), 1) }), () => c.act === "dizzy");
  assert.ok(idea.x.turn > old + .14);
  assert.equal(c.act, "dizzy");
  assert.ok(walk.all.some(({ e }) => e.type === "boss" && e.what === "caught"));
});

test("the single flying nut reverses its actual velocity at a drum", () => {
  const w = stage(-8.4, -5, { world: "toolbox", team: ["bolt", "lamine", "sprinkle"], joined: ["bolt"] });
  const lead = crook(w, "shield", -10.42, -5);
  const back = crook(w, "shield", -6.07, -5);
  setAct(lead, "rest", 99);
  setAct(back, "rest", 99);
  active(w).heading = -Math.PI / 2;
  run(w, .07);
  assert.equal(w.state.button, "power");
  step(w, input({ action: true, move: [-1, 0] }));
  assert.equal(w.state.powers!.length, 1);
  const shot = w.state.powers![0];
  assert.equal(shot.act, "nut");
  assert.ok(shot.vel[0] < 0);
  run(w, .65, {}, () => shot.act === "ricochet");
  assert.equal(shot.act, "ricochet");
  assert.ok(shot.vel[0] > 0);
  assert.equal(lead.act, "dizzy");
  run(w, .92);
  assert.equal(back.act, "dizzy");
});

test("twelve visual-only beginners oil, fit the washer, and finish the catch", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = start(1, seed), bot = PLAYERS.beginner(seed), camera = createCamera();
    run(w, 125, () => bot({ ...w.state, hint: null, hintAt: null }, camera(w.state)), () => w.state.phase === "won");
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${boss(w).stage}, ${boss(w).act}`);
  }
});

test("blind movement and button presses cannot win the level or checkpoint", () => {
  for (const who of ["none", "masher", "holder", "tapper", "circler"]) {
    for (let seed = 1; seed <= 12; seed++) {
      const cfg = setup({ world: "toolbox", seed, losses: seed % 2 ? 0 : 3 });
      assert.notEqual(play(cfg, who, 200).end, "won", `${who} full seed ${seed}`);
      assert.notEqual(play({ ...cfg, from: { wave: 3, bossStage: 1 } }, who, 200).end, "won", `${who} checkpoint seed ${seed}`);
    }
  }
});

test("Nuts and Bolt's signs use at most four words", () => {
  for (const s of Object.values(signs.hints)) assert.ok(s.line.split(/\s+/).length <= 4, s.line);
});
