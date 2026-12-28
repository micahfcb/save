import assert from "node:assert/strict";
import { test } from "node:test";
import type { TrailDot as Part } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { active, flatDist, setAct, type World } from "../src/sim/world.ts";
import { diva as signs } from "../src/ui/bosses/diva.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 = 1, seed = 7) => {
  const w = createWorld(setup({ world: "choirhill", seed, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const boss = (w: World) => w.state.boss!;
const parts = (w: World, id: string) => boss(w).parts!.filter((p) => p.id.startsWith(id));
const look = (w: World, p: Part) => put(active(w), p.pos[0], p.pos[2] + .55);
const gather = (w: World, i: number) => {
  const p = parts(w, "bird")[i];
  look(w, p);
  run(w, .55);
  assert.equal(p.act, "follow");
  return p;
};
const perchOf = (w: World, p: Part) => parts(w, "perch").find((k) => k.id.at(-1) === p.id.at(-1))!;

test("the partner shows a real bird before the fight and the choir starts empty", () => {
  const w = createWorld(setup({ world: "choirhill", from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 10, {}, () => w.state.phase === "boss");
  const seen = log.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
  assert.ok(seen.includes("peek"));
  assert.ok(seen.includes("join"));
  assert.ok(seen.includes("perch"));
  assert.ok(!seen.includes("sing"));
  assert.equal(boss(w).x.perched, 0);
  assert.ok(parts(w, "bird").every((p) => p.act === "hidden"));
});

test("a rustling leaf opens into a bird that moves and trails the hero", () => {
  const w = start(), bird = parts(w, "bird")[0], leaf = parts(w, "leaf")[0];
  assert.equal(leaf.act, "rustle");
  assert.equal(bird.act, "hidden");
  look(w, leaf);
  step(w, input());
  assert.equal(leaf.act, "spent");
  assert.equal(bird.act, "peek");
  run(w, .36);
  assert.equal(bird.act, "follow");
  const oldX = bird.pos[0], hero = active(w);
  run(w, .85, { move: [oldX < 0 ? 1 : -1, 0] });
  assert.ok(Math.abs(bird.pos[0] - oldX) > 2);
  assert.ok(flatDist(bird.pos, hero.pos) > .7);
  assert.ok(flatDist(bird.pos, hero.pos) < 2);
  assert.equal(boss(w).x.follow, 1);
});

test("an unmatched crest cannot sit, and an empty perch cannot advance the conductor", () => {
  const w = start(2), b = boss(w), bird = gather(w, 0);
  const place = perchOf(w, bird), wrong = parts(w, "perch").find((p) => p !== place)!;
  look(w, wrong);
  run(w, 2.4);
  assert.equal(bird.act, "follow");
  assert.notEqual(wrong.act, "filled");
  assert.equal(b.x.perched, 0);
  assert.equal(b.x.beat, 0);
  look(w, place);
  run(w, 2.5, {}, () => bird.act === "seated");
  assert.equal(bird.act, "seated");
  assert.equal(place.act, "filled");
  assert.equal(b.x.perched, 1);
});

test("a careless kick scatters a follower and keeps earlier singers seated", () => {
  const w = start(2), b = boss(w), first = gather(w, 0);
  look(w, perchOf(w, first));
  run(w, 2.8, {}, () => first.act === "seated");
  assert.equal(b.x.perched, 1);
  const another = gather(w, 1);
  step(w, input({ action: true }));
  assert.equal(another.act, "spooked");
  assert.equal(first.act, "seated");
  assert.equal(b.x.perched, 1);
  put(active(w), 0, 8.5);
  run(w, .8);
  assert.equal(another.act, "spooked");
  look(w, another);
  run(w, .33);
  assert.equal(another.act, "follow");
  assert.equal(b.x.follow, 1);
});

test("a visible Diva pulse warns before it startles one straggler", () => {
  const w = start(3), b = boss(w), bird = gather(w, 0), h = active(w);
  run(w, 8.1);
  const [x, , z] = bird.pos;
  put(h, x + (x > 0 ? -6.2 : 6.2), z);
  step(w, input());
  const pulse = parts(w, "pulse")[0];
  assert.equal(pulse.act, "warn");
  assert.ok(pulse.dur > 2);
  assert.equal(b.act, "flare");
  assert.equal(bird.act, "follow");
  put(h, x, z + .65);
  run(w, .75);
  assert.equal(bird.act, "follow");
  const consequence = run(w, .8);
  assert.equal(bird.act, "spooked");
  assert.equal(pulse.act, "spook");
  assert.ok(consequence.all.some(({ e }) => e.type === "boss" && e.what === "spook"));
  assert.equal(b.x.perched, 0);
});

test("the conductor accepts alternating active steps, and eight birds open the curtain", () => {
  const w = start(3), b = boss(w), player = PLAYERS.average(7), camera = createCamera();
  const control = () => player(w.state, camera(w.state));
  run(w, 45, control, () => b.act === "conduct");
  assert.equal(b.act, "conduct");
  assert.equal(b.x.perched, 8);
  const pads = parts(w, "beat"), correct = pads.find((p) => p.act === "next")!;
  const other = pads.find((p) => p !== correct)!;
  put(active(w), correct.pos[0], correct.pos[2]);
  run(w, .75);
  assert.equal(b.x.beat, 0);
  put(active(w), other.pos[0] * 1.65, other.pos[2]);
  run(w, .26, { move: [other.pos[0] < 0 ? 1 : -1, 0] });
  assert.equal(b.x.beat, 0);
  const scene = run(w, 18, control, () => b.act === "dizzy");
  const events = scene.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
  assert.equal(events.filter((e) => e === "beat").length, 4);
  assert.equal(events.filter((e) => e === "curtain").length, 1);
  assert.equal(b.act, "dizzy");
  assert.equal(b.x.curtain, 1);
  assert.equal(b.x.rounds, 3);
  assert.ok(parts(w, "bird").every((p) => p.act === "sing"));
});

test("in a wave, a led singer sends out one visual chord when crooks approach", () => {
  const w = stage(0, 12, { world: "choirhill" });
  const all = w.state.idea!.parts!, bird = all.find((p) => p.id === "bird0")!, perch = all.find((p) => p.id === "perch0")!;
  run(w, 1.3);
  look(w, bird);
  run(w, .55);
  assert.equal(bird.act, "follow");
  look(w, perch);
  run(w, 1, {}, () => bird.act === "seated");
  assert.equal(bird.act, "seated");
  const c = crook(w, "shield", perch.pos[0] + 2.75, perch.pos[2]);
  setAct(c, "rest", 99);
  step(w, input());
  assert.equal(bird.act, "sing");
  assert.equal(c.act, "rest");
  const wave = run(w, .8);
  assert.equal(c.act, "dizzy");
  assert.ok(wave.all.some(({ e }) => e.type === "boss" && e.what === "caught"));
  const late = crook(w, "shield", perch.pos[0] + 1.9, perch.pos[2] + .3);
  setAct(late, "rest", 99);
  run(w, 1);
  assert.equal(late.act, "rest");
});

test("Diva's chord sways three crooks and leaves them dizzy", () => {
  const w = stage(0, 8, { team: ["diva", "lamine", "sprinkle"], joined: ["diva"] });
  const crooks = [5.9, 3.2, .9, -1].map((z) => {
    const c = crook(w, "shield", 0, z);
    setAct(c, "rest", 99);
    return c;
  });
  run(w, .06);
  assert.equal(w.state.button, "power");
  const swing = [0, 0, 0];
  const performance = run(w, 1.45, (t) => {
    for (let i = 0; i < 3; i++) swing[i] = Math.max(swing[i], Math.abs(crooks[i].pos[0]));
    return { action: t < .08 };
  });
  assert.ok(swing.every((x) => x > .12), swing.join(", "));
  assert.ok(crooks.slice(0, 3).every((c) => c.act === "dizzy"));
  assert.equal(crooks[3].act, "rest");
  assert.ok(performance.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 3));
});

test("twelve visual-only beginners sing through all three rounds and finish the catch", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = start(1, seed), bot = PLAYERS.beginner(seed), camera = createCamera();
    run(w, 135, () => bot({ ...w.state, hint: null, hintAt: null }, camera(w.state)), () => w.state.phase === "won");
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${boss(w).stage}, ${boss(w).act}`);
  }
});

test("blind inputs do not win the level or the boss checkpoint", () => {
  for (const who of ["none", "masher", "holder", "tapper", "circler"]) {
    for (let seed = 1; seed <= 12; seed++) {
      const cfg = setup({ world: "choirhill", seed, losses: seed % 2 ? 0 : 3 });
      assert.notEqual(play(cfg, who, 200).end, "won", `${who} full seed ${seed}`);
      assert.notEqual(play({ ...cfg, from: { wave: 3, bossStage: 1 } }, who, 200).end, "won", `${who} checkpoint seed ${seed}`);
    }
  }
});

test("Diva's signs use at most four words", () => {
  for (const s of Object.values(signs.hints)) assert.ok(s.line.split(/\s+/).length <= 4, s.line);
});
