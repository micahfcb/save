import assert from "node:assert/strict";
import { test } from "node:test";
import type { TrailDot as Part } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { active, setAct, type World } from "../src/sim/world.ts";
import { fondue as signs } from "../src/ui/bosses/fondue.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 = 1, seed = 7) => {
  const w = createWorld(setup({ world: "chocoriver", seed, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const boss = (w: World) => w.state.boss!;
const all = (w: World, id: string) => boss(w).parts!.filter((p) => p.id === id);
const control = (w: World, seed = 7) => {
  const player = PLAYERS.average(seed), camera = createCamera();
  return () => player(w.state, camera(w.state));
};
function push(w: World, p: Part, gap: Part): [number, number] {
  const dx = gap.pos[0] - p.pos[0], dz = gap.pos[2] - p.pos[2], d = Math.hypot(dx, dz);
  put(active(w), p.pos[0] - dx / d * 1.48, p.pos[2] - dz / d * 1.48);
  return [dx / d, -dz / d];
}

test("the partner physically plugs the first gap in the show and the fight resets", () => {
  const w = createWorld(setup({ world: "chocoriver", from: { wave: 3, bossStage: 1 } }));
  const show = run(w, 10, {}, () => w.state.phase === "boss");
  const events = show.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
  assert.ok(events.includes("push"));
  assert.ok(events.includes("seal"));
  assert.ok(!events.includes("drain"));
  assert.equal(boss(w).x.closed, 0);
  assert.ok(all(w, "gap").every((p) => p.act === "open"));
});

test("the visible current carries a hero while a bank marshmallow stays put", () => {
  const w = start(), b = boss(w), m = all(w, "mallow")[0];
  const here = [...m.pos], a = put(active(w), 0, 5.5);
  const pool = all(w, "pool")[3], age = pool.t;
  run(w, .8);
  assert.ok(a.pos[2] > 6.0);
  assert.ok(pool.t > age + .8);
  assert.deepEqual([m.pos[0], m.pos[2]], [here[0], here[2]]);
  assert.equal(b.x.closed, 0);
});

test("standing or kicking does not dam the river, but a continuous shove does", () => {
  const w = start(), b = boss(w), m = all(w, "mallow")[0], gap = all(w, "gap")[0];
  const move = push(w, m, gap), x = m.pos[0];
  run(w, .6, { action: true });
  assert.equal(m.pos[0], x);
  assert.equal(b.x.closed, 0);
  run(w, 2, { move }, () => m.act === "wedge");
  assert.equal(m.act, "wedge");
  assert.equal(gap.act, "wedge");
  const width = m.dur;
  run(w, .65);
  assert.equal(gap.act, "sealed");
  assert.ok(m.dur > width + .2);
  assert.equal(b.x.closed, 1);
  const pool = all(w, "pool")[3], sample = pool.t;
  const hero = put(active(w), 0, 5.5);
  run(w, .8);
  assert.equal(pool.act, "slow");
  assert.ok(pool.t - sample < .65);
  assert.ok(hero.pos[2] - 5.5 < .4);
});

test("a melted floating marshmallow comes back to the bank and preserves earlier plugs", () => {
  const w = start(3), b = boss(w);
  const player = control(w);
  run(w, 12, player, () => b.x.closed === 1);
  assert.equal(b.x.closed, 1);
  const sealed = all(w, "gap")[0], p = all(w, "mallow")[1];
  const bank = [...p.pos], hero = active(w);
  put(hero, p.pos[0], p.pos[2] - 1.45);
  run(w, .53, { move: [0, -1] });
  assert.ok(p.pos[2] > bank[2] + 1);
  put(hero, p.pos[0] + 1.45, p.pos[2]);
  run(w, .63, { move: [-1, 0] });
  assert.ok(p.pos[0] < 4.85);
  put(hero, 10, 11.5);
  const drift = run(w, 22, {}, () => p.act === "melt");
  assert.equal(p.act, "melt");
  assert.ok(drift.all.some(({ e }) => e.type === "boss" && e.what === "melt"));
  const recover = run(w, .9);
  assert.equal(p.act, "stock");
  assert.equal(p.pos[0], bank[0]);
  assert.equal(p.pos[2], bank[2]);
  assert.ok(recover.all.some(({ e }) => e.type === "boss" && e.what === "return"));
  assert.equal(sealed.act, "sealed");
  assert.equal(b.x.closed, 1);
});

test("the final gate warns, turns the current sideways, and keeps the lower dam", () => {
  const w = start(3), b = boss(w), gate = all(w, "gate")[0];
  run(w, 12, control(w), () => b.act === "gate");
  assert.equal(gate.act, "warn");
  assert.equal(b.x.gate, 0);
  assert.equal(b.x.closed, 1);
  const a = put(active(w), 0, -4.9);
  run(w, .6);
  assert.equal(gate.act, "warn");
  assert.equal(a.pos[0], 0);
  const log = run(w, 2.1);
  assert.equal(gate.act, "open");
  assert.ok(a.pos[0] > .28);
  assert.equal(b.x.closed, 1);
  assert.ok(log.all.some(({ e }) => e.type === "boss" && e.what === "gate"));
});

test("the gravy boat settles on its keel after four plugs drain the last pools", () => {
  const w = start(3), b = boss(w);
  assert.ok(b.pos[1] > .15);
  const log = run(w, 35, control(w), () => b.act === "dizzy");
  const heard = log.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
  assert.equal(heard.filter((e) => e === "seal").length, 4);
  assert.equal(heard.filter((e) => e === "ground").length, 1);
  assert.equal(b.act, "dizzy");
  assert.equal(b.x.rounds, 3);
  assert.equal(b.pos[1], 0);
  assert.ok(all(w, "pool").every((p) => p.act === "dry"));
  assert.ok(all(w, "mallow").every((p) => p.act === "plug"));
});

test("plugging a wave gap sends a visible splash to a crook downstream", () => {
  const w = stage(0, 14, { world: "chocoriver" });
  const parts = w.state.idea!.parts!, m = parts.find((p) => p.id === "mallow")!, gap = parts.find((p) => p.id === "gap")!;
  const p = crook(w, "shield", gap.pos[0], gap.pos[2] + 2.65);
  setAct(p, "rest", 99);
  const move = push(w, m, gap);
  run(w, 3, { move }, () => m.act === "wedge");
  assert.equal(m.act, "wedge");
  run(w, .58, {}, () => gap.act === "sealed");
  assert.equal(gap.act, "sealed");
  const spray = parts.find((q) => q.id === "splash")!;
  assert.equal(spray.act, "flow");
  assert.equal(p.act, "rest");
  const log = run(w, .64);
  assert.equal(p.act, "dizzy");
  assert.ok(log.all.some(({ e }) => e.type === "boss" && e.what === "caught"));
});

test("the hero wave pushes four crooks before they lose their balance", () => {
  const w = stage(0, 8, { world: "chocoriver", team: ["fondue", "lamine", "sprinkle"], joined: ["fondue"] });
  const crooks = [6.2, 4.1, 2, .5, -1.75].map((z) => {
    const c = crook(w, "shield", 0, z);
    setAct(c, "rest", 99);
    return c;
  });
  const original = crooks.map((c) => c.pos[2]);
  run(w, .08);
  assert.equal(w.state.button, "power");
  const wave = run(w, 1.5, (t) => ({ action: t < .07 }));
  assert.ok(crooks.slice(0, 4).every((c, i) => c.act === "dizzy" && c.pos[2] < original[i] - .4));
  assert.equal(crooks[4].act, "rest");
  assert.ok(wave.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 4));
});

test("twelve visual-only beginners can dam all rounds and complete the catch", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = start(1, seed), player = PLAYERS.beginner(seed), camera = createCamera();
    run(w, 115, () => player({ ...w.state, hint: null, hintAt: null }, camera(w.state)), () => w.state.phase === "won");
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${boss(w).stage}, ${boss(w).act}`);
  }
});

test("blind inputs do not win the level or the boss checkpoint", () => {
  for (const who of ["none", "masher", "holder", "tapper", "circler"]) {
    for (let seed = 1; seed <= 12; seed++) {
      const cfg = setup({ world: "chocoriver", seed, losses: seed % 2 ? 0 : 3 });
      assert.notEqual(play(cfg, who, 200).end, "won", `${who} full seed ${seed}`);
      assert.notEqual(play({ ...cfg, from: { wave: 3, bossStage: 1 } }, who, 200).end, "won", `${who} checkpoint seed ${seed}`);
    }
  }
});

test("Fondue's signs use at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(/\s+/).length <= 4, h.line);
});
