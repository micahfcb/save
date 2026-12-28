import assert from "node:assert/strict";
import { test } from "node:test";
import { HOVER } from "../src/contract.ts";
import { BALANCE_CENTER as C, balanceSurface } from "../src/sim/bosses/balance.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { active, setAct, type World } from "../src/sim/world.ts";
import { balance as signs } from "../src/ui/bosses/balance.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 = 1, seed = 7, losses = 0) => {
  const w = createWorld(setup({ world: "circus", seed, losses, from: { wave: 3, bossStage } }));
  run(w, 11, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find((p) => p.id === id)!;
const driver = (w: World, seed = 7) => {
  const hand = PLAYERS.average(seed), camera = createCamera();
  return () => hand(w.state, camera(w.state));
};

test("the partner tips the actual plate in the show without landing a round", () => {
  const w = createWorld(setup({ world: "circus", from: { wave: 3, bossStage: 1 } }));
  const show = run(w, 11, {}, () => w.state.phase === "boss");
  const heard = show.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
  assert.ok(heard.includes("tilt") && heard.includes("roll"));
  assert.ok(!heard.includes("land"));
  assert.equal(boss(w).x.rounds, 0);
  assert.equal(part(w, "plate").t, 0);
});

test("the hero's actual position sets deck height and rolls the ball downhill", () => {
  const w = start(), b = boss(w), p = part(w, "ball"), board = part(w, "plate"), hero = active(w);
  put(hero, 0, C[2]);
  run(w, .72);
  const before = p.pos[0];
  assert.ok(Math.abs(board.t) < 1e-8);
  assert.ok(Math.abs(hero.pos[1] - (C[1] + HOVER)) < .01);
  put(hero, 4.8, C[2]);
  run(w, 1.15);
  assert.ok(board.t < -.09);
  assert.ok(p.pos[0] > before + .55 && b.x.vx > .9);
  assert.ok(Math.abs(hero.pos[1] - HOVER - balanceSurface(hero.pos[0], hero.pos[2], board.heading, board.t)) < .02);
  assert.ok(Math.abs(b.pos[1] - p.pos[1] - .60) < .001);
});

test("the heavy crook wins near the pivot, and the far edge reverses the load", () => {
  const w = start(2), b = boss(w), hero = active(w);
  put(hero, -1.28, C[2]);
  run(w, .90);
  assert.ok(b.x.load > 3.4);
  assert.ok(b.x.roll < -.03 && b.x.vx > .32);
  put(hero, -6.12, C[2]);
  run(w, 1.4);
  assert.ok(b.x.roll > .065);
  assert.ok(b.x.vx < -.85);
});

test("a local kick physically pushes the heavy crook off the plate", () => {
  const w = start(2), b = boss(w), weight = part(w, "weight");
  const x = weight.pos[0];
  put(active(w), x - 1.03, weight.pos[2]);
  step(w, input());
  assert.equal(w.state.button, "kick");
  assert.ok(w.state.target !== null && w.state.target < -1);
  assert.equal(w.state.hint, "balance-nudge");
  step(w, input({ action: true }));
  assert.equal(weight.act, "slide");
  run(w, 1.45);
  assert.ok(weight.pos[0] > x + 2.7);
  assert.equal(weight.act, "off");
  assert.equal(b.x.load, 0);
});

test("a miss around the wrong edge returns the ball without losing the last landing", () => {
  const w = start(2), b = boss(w);
  put(active(w), 5.95, C[2]);
  const fall = run(w, 9, {}, () => b.act === "fall");
  assert.ok(fall.all.some(({ e }) => e.type === "boss" && e.what === "fall"));
  assert.equal(b.act, "fall");
  assert.equal(b.x.rounds, 1);
  put(active(w), -5.95, C[2]);
  const settle = run(w, 1.40);
  assert.ok(settle.all.some(({ e }) => e.type === "boss" && e.what === "return"));
  assert.equal(b.stage, 2);
  assert.equal(b.x.rounds, 1);
  assert.ok(Math.abs(part(w, "ball").pos[0]) < 2);
});

test("the last pivot changes the physical downhill direction", () => {
  const w = start(3), b = boss(w), board = part(w, "plate"), initial = board.heading;
  put(active(w), 4.65, C[2] - 3.39);
  run(w, 1.36);
  assert.ok(Math.abs(board.heading - initial) > .24);
  assert.equal(board.heading, b.x.axis);
  assert.ok(b.x.vx > .25 && b.x.vz < -.18);
  assert.ok(Math.abs(board.t) > .03);
});

test("the last pillow landing and the bouquet face the audience", () => {
  const w = start(3), b = boss(w), hand = driver(w);
  run(w, 22, hand, () => b.act === "land");
  assert.equal(b.act, "land");
  assert.equal(b.heading, Math.PI);
  const cushion = part(w, "pillow");
  run(w, 1.2, {}, () => b.act === "flip");
  const bouquet = part(w, "bouquet");
  assert.equal(b.act, "flip");
  assert.equal(cushion.act, "cushion");
  assert.equal(part(w, "ball").act, "off");
  assert.equal(bouquet.act, "flip");
  assert.equal(b.heading, Math.PI);
  const atStart = bouquet.pos[1];
  run(w, .48);
  assert.ok(bouquet.pos[1] > atStart + .55);
  assert.equal(b.heading, Math.PI);
  run(w, .74);
  assert.equal(b.act, "dizzy");
  assert.equal(b.x.rounds, 3);
});

test("the wave ball hits a crook only after the pilot tips the practice plate", () => {
  const w = stage(0, 13, { world: "circus" });
  const idea = w.state.idea!, plate = idea.parts![0], ball = idea.parts![2];
  const c = crook(w, "shield", 1.72, C[2]);
  setAct(c, "rest", 99);
  run(w, .85);
  assert.ok(Math.abs(plate.t) < 1e-8);
  assert.equal(c.act, "rest");
  put(active(w), 5.69, C[2]);
  const wave = run(w, 5, {}, () => c.act === "dizzy");
  assert.ok(plate.t < -.05);
  assert.ok(ball.pos[0] > .55 && Math.abs(c.pos[0] - ball.pos[0]) < 1.08);
  assert.equal(c.act, "dizzy");
  assert.ok(wave.all.some(({ e }) => e.type === "boss" && e.what === "caught"));
});

test("the hero tosses three staggered arcing balls at separate crooks", () => {
  const w = stage(0, 12, { world: "circus", team: ["balance", "lamine", "sprinkle"], joined: ["balance"] });
  const crooks = [[-2.1, 7.1], [0, 6.2], [2.1, 7.1], [0, 1.8]].map(([x, z]) => {
    const c = crook(w, "shield", x, z);
    setAct(c, "rest", 99);
    return c;
  });
  run(w, .08);
  assert.equal(w.state.button, "power");
  step(w, input({ action: true }));
  const shots = [...w.state.powers!];
  assert.equal(shots.length, 3);
  assert.ok(shots[0].t > shots[1].t && shots[1].t > shots[2].t);
  let height = 0;
  const wave = run(w, 1.45, () => {
    for (const p of shots) height = Math.max(height, p.pos[1]);
    return {};
  });
  assert.ok(height > 1.42);
  assert.ok(crooks.slice(0, 3).every((c) => c.act === "dizzy"));
  assert.equal(crooks[3].act, "rest");
  assert.ok(wave.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 3));
});

test("twelve visual-only beginners balance three landings and finish the catch", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = start(1, seed), hand = PLAYERS.beginner(seed), camera = createCamera();
    run(w, 115, () => hand({ ...w.state, hint: null, hintAt: null }, camera(w.state)), () => w.state.phase === "won");
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${boss(w).stage}, ${boss(w).act}`);
  }
});

test("blind movement and button presses cannot win the level or checkpoint", () => {
  for (const who of ["none", "masher", "holder", "tapper", "circler"]) {
    for (let seed = 1; seed <= 12; seed++) {
      const cfg = setup({ world: "circus", seed, losses: seed % 2 ? 0 : 3 });
      assert.notEqual(play(cfg, who, 200).end, "won", `${who} full seed ${seed}`);
      assert.notEqual(play({ ...cfg, from: { wave: 3, bossStage: 1 } }, who, 200).end, "won", `${who} checkpoint seed ${seed}`);
    }
  }
});

test("Bobo's signs use at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(/\s+/).length <= 4, h.line);
});
