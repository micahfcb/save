import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { CAROUSEL_CENTER as CENTER, carouselPoint } from "../src/sim/bosses/merry.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { dirX, dirZ, headingOf, wrap } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { active, flatDist, setAct, type World } from "../src/sim/world.ts";
import { merry as signs } from "../src/ui/bosses/merry.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 = 1, seed = 7, losses = 0) => {
  const w = createWorld(setup({ world: "carousel", seed, losses, from: { wave: 3, bossStage } }));
  run(w, 11, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const boss = (w: World) => w.state.boss!;
const parts = (w: World, id: string) => boss(w).parts!.filter((p) => p.id === id);
const angle = (pos: V3) => headingOf(pos[0] - CENTER[0], pos[2] - CENTER[2]);
const toward = (h: number): [number, number] => [-dirX(h), dirZ(h)];
const control = (w: World, seed = 7) => {
  const player = PLAYERS.average(seed), camera = createCamera();
  return () => player(w.state, camera(w.state));
};
const oldSaddle = (w: World) => parts(w, "saddle" + boss(w).x.ring)[boss(w).x.seat];

test("the partner demonstrates an empty saddle without spending a round", () => {
  const w = createWorld(setup({ world: "carousel", from: { wave: 3, bossStage: 1 } }));
  const show = run(w, 11, {}, () => w.state.phase === "boss");
  assert.ok(show.all.some(({ e }) => e.type === "boss" && e.what === "board"));
  assert.ok(!show.all.some(({ e }) => e.type === "boss" && e.what === "land"));
  assert.equal(boss(w).x.ring, -1);
  assert.equal(boss(w).x.rounds, 0);
});

test("three rings counter-rotate and a seated rider moves with the saddle while idle", () => {
  const w = start(2), b = boss(w), hero = active(w);
  const rings = [0, 1, 2].map((i) => parts(w, "ring" + i)[0]);
  const first = rings.map((p) => p.heading), where = [...hero.pos];
  run(w, .9);
  assert.ok(wrap(rings[0].heading - first[0]) > .25);
  assert.ok(wrap(rings[1].heading - first[1]) < -.33);
  assert.ok(wrap(rings[2].heading - first[2]) > .36);
  assert.equal(oldSaddle(w).act, "ridden");
  assert.ok(flatDist(hero.pos, oldSaddle(w).pos) < .001);
  assert.ok(flatDist(hero.pos, where as V3) > 1.7);
  assert.equal(b.x.ring, 1);
});

test("an occupied saddle is refused and stepping to an empty one mounts it", () => {
  const w = start(), b = boss(w), u = active(w);
  const crowded = parts(w, "saddle0").find((p) => p.act === "busy")!;
  let h = angle(crowded.pos);
  let entry = carouselPoint(h, 9.12, 0);
  put(u, entry[0], entry[2]);
  run(w, .24, { move: toward(h) });
  assert.equal(b.x.ring, -1);
  const vacancy = parts(w, "saddle0").find((p) => p.act === "empty")!;
  h = angle(vacancy.pos);
  entry = carouselPoint(h, 9.07, 0);
  put(u, entry[0], entry[2]);
  run(w, .14);
  assert.equal(b.x.ring, -1);
  const boarding = run(w, .6, { move: toward(h) }, () => b.act === "ride");
  assert.ok(boarding.all.some(({ e }) => e.type === "boss" && e.what === "board"));
  assert.equal(b.x.ring, 0);
  assert.equal(oldSaddle(w), vacancy);
  assert.ok(flatDist(u.pos, vacancy.pos) < .001);
});

test("a missed opening keeps the rider on the same saddle without a time limit", () => {
  const w = start(2), b = boss(w), p = oldSaddle(w), u = active(w);
  const held = run(w, 14);
  assert.ok(held.all.some(({ e }) => e.type === "boss" && e.what === "open"));
  assert.equal(b.x.ring, 1);
  run(w, 7, {}, () => b.x.open === 0);
  if (b.x.open !== 0) assert.fail("the mirror gate should close again");
  step(w, input({ move: toward(angle(p.pos)) }));
  assert.equal(b.act, "ride");
  assert.equal(b.x.rounds, 1);
  assert.equal(p.act, "ridden");
  assert.ok(flatDist(u.pos, p.pos) < .001);
});

test("the aligned bridge carries a real crossing between moving seats", () => {
  const w = start(2), b = boss(w), u = active(w);
  run(w, 17, control(w), () => b.act === "transfer");
  assert.equal(b.act, "transfer");
  assert.equal(parts(w, "bridge")[0].act, "ride");
  assert.ok(parts(w, "bridge")[0].dur > 2.4);
  assert.ok(parts(w, "gate1").some((p) => p.act === "open"));
  assert.ok(parts(w, "gate2").some((p) => p.act === "open"));
  run(w, .20);
  const radius = flatDist(u.pos, CENTER);
  assert.ok(radius < 5.25 && radius > 3.55, String(radius));
  run(w, .38);
  assert.equal(b.x.ring, 2);
  assert.equal(b.x.rounds, 2);
  assert.equal(b.stage, 3);
  assert.ok(flatDist(u.pos, oldSaddle(w).pos) < .001);
});

test("only the hub key springs the queen out of the palace", () => {
  const w = start(3, 7, 1), b = boss(w);
  const key = parts(w, "key")[0], palace = parts(w, "palace")[0];
  run(w, .42, { grab: true });
  assert.equal(key.act, "fixed");
  assert.equal(palace.act, "closed");
  run(w, .12);
  run(w, 19, control(w), () => b.act === "key");
  assert.equal(b.x.ring, 3);
  assert.equal(key.act, "loose");
  assert.equal(palace.act, "closed");
  assert.equal(b.x.rounds, 3);
  const grip = run(w, .45, { grab: true }, () => key.act === "held");
  assert.ok(grip.all.some(({ e }) => e.type === "boss" && e.what === "key"));
  const initial = key.pos[2];
  run(w, .4, { grab: true });
  assert.equal(b.x.key, 0);
  assert.equal(key.pos[2], initial);
  run(w, .23, { grab: true, move: [0, -1] });
  assert.ok(b.x.key > 0 && b.x.key < 1);
  assert.ok(key.pos[2] > initial);
  const first = b.x.key;
  run(w, .18);
  assert.equal(key.act, "loose");
  assert.equal(b.x.key, first);
  run(w, .3, { grab: true }, () => key.act === "held");
  const tug = run(w, 1.4, { grab: true, move: [0, -1] }, () => b.act === "spring");
  assert.ok(tug.all.some(({ e }) => e.type === "boss" && e.what === "spring"));
  assert.equal(key.act, "turn");
  run(w, .45);
  assert.ok(b.pos[1] > .4);
  assert.ok(b.x.palace > 0);
  run(w, .95);
  assert.equal(b.act, "dizzy");
  assert.equal(b.x.palace, 1);
  assert.equal(key.act, "turned");
});

test("a warm-up horse gives a real ride and sweeps one nearby pursuer", () => {
  const w = stage(0, 13, { world: "carousel" });
  run(w, .92);
  const idea = w.state.idea!, p = idea.parts![1], hero = active(w);
  const h = angle(p.pos), foot = carouselPoint(h, 6.59, 0);
  put(hero, foot[0], foot[2]);
  run(w, .33, { move: toward(h) }, () => idea.x.rider === hero.id);
  assert.equal(idea.x.rider, hero.id);
  assert.equal(p.act, "ridden");
  const ahead = carouselPoint(angle(p.pos) + .13, 5.95, 0);
  const c = crook(w, "shield", ahead[0], ahead[2]);
  setAct(c, "rest", 99);
  const old = [...hero.pos] as V3;
  const wave = run(w, .48);
  assert.equal(c.act, "dizzy");
  assert.ok(flatDist(old, hero.pos) > .35);
  assert.ok(wave.all.some(({ e }) => e.type === "boss" && e.what === "caught"));
});

test("the hero gallop gives three horses separate strikes", () => {
  const w = stage(0, 11, { world: "carousel", team: ["merry", "lamine", "sprinkle"], joined: ["merry"] });
  const crooks = [[-2, 7], [0, 6], [2, 7], [0, 2.05]].map(([x, z]) => {
    const c = crook(w, "shield", x, z);
    setAct(c, "rest", 99);
    return c;
  });
  run(w, .06);
  assert.equal(w.state.button, "power");
  step(w, input({ action: true }));
  assert.equal(w.state.powers!.length, 3);
  const wave = run(w, 1.4);
  assert.ok(crooks.slice(0, 3).every((c) => c.act === "dizzy"));
  assert.equal(crooks[3].act, "rest");
  assert.ok(wave.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 3));
});

test("twelve visual-only beginners finish the crossings, key and catch", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = start(1, seed), player = PLAYERS.beginner(seed), camera = createCamera();
    run(w, 125, () => player({ ...w.state, hint: null, hintAt: null }, camera(w.state)), () => w.state.phase === "won");
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${boss(w).stage}, ${boss(w).act}`);
  }
});

test("blind movement and button presses do not win the level or checkpoint", () => {
  for (const who of ["none", "masher", "holder", "tapper", "circler"]) {
    for (let seed = 1; seed <= 12; seed++) {
      const cfg = setup({ world: "carousel", seed, losses: seed % 2 ? 0 : 3 });
      assert.notEqual(play(cfg, who, 200).end, "won", `${who} full seed ${seed}`);
      assert.notEqual(play({ ...cfg, from: { wave: 3, bossStage: 1 } }, who, 200).end, "won", `${who} checkpoint seed ${seed}`);
    }
  }
});

test("Merry's signs use at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(/\s+/).length <= 4, h.line);
});
