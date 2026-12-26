import assert from "node:assert/strict";
import { test } from "node:test";
import { word } from "../src/sim/bosses/word.ts";
import { hitHero } from "../src/sim/caught.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { putInJail } from "../src/sim/jail.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, has, input, put, run, setup, stage, units, type Log } from "./help/sim.ts";

const tap = (t: number) => ({ action: t < 0.1 });
const did = (l: Log, what: string) => l.all.some((x) => x.e.type === "boss" && x.e.what === what);
/** The word stands before the hero, out of breath, and nobody else is near. */
function fight(stage = 1, more = {}): World {
  const w = createWorld(setup({ world: "comic", from: { wave: 3, bossStage: stage }, ...more }));
  while (w.state.phase !== "boss" || w.state.boss!.act !== "march") step(w, input());
  for (const u of units(w)) if (u.kind === "pal") put(u, 16, 14);
  const b = w.state.boss!;
  put(active(w), 0, 15);
  active(w).heading = 0;
  b.pos[0] = 0;
  b.pos[2] = 9;
  b.heading = Math.PI;
  b.act = "rest";
  b.t = 0;
  b.dur = 6;
  step(w, input());
  return w;
}
/** Only this letter is there, `z` metres before the hero, and does nothing yet. */
function letter(w: World, i: number, x: number, z: number, act: string) {
  run(w, 1, tap);
  assert.equal(w.state.boss!.act, "apart");
  const list = w.state.boss!.parts!;
  list.forEach((l, k) => {
    if (k === i || l.act === "jailed") return;
    l.pos[0] = -15 + k * 2;
    l.pos[2] = -11;
    l.act = "dizzy";
    l.t = 0;
    l.dur = 60;
  });
  const l = list[i];
  l.act = act;
  l.t = 0;
  l.dur = 60;
  l.pos[0] = active(w).pos[0] + x;
  l.pos[2] = active(w).pos[2] - z;
  l.heading = Math.PI;
  w.state.ball.state = "ready";
  return l;
}

test("only the nose, and only from the front and while he is out of breath", () => {
  const w = fight();
  assert.equal(w.state.target, -1);
  const l = run(w, 0.8, tap);
  assert.ok(did(l, "apart"));
  assert.equal(w.state.boss!.solid, 0);

  const shut = fight();
  shut.state.boss!.act = "march";
  shut.state.boss!.x.tired = 0;
  run(shut, 0.05);
  assert.equal(shut.state.target, null, "no mark while he holds it");
  assert.ok(did(run(shut, 0.8, tap), "nose"), "and he says so");

  const behind = fight();
  behind.state.boss!.heading = 0;
  run(behind, 0.02);
  assert.equal(behind.state.target, null);
});

test("B: his belly bounces the ball off, and a wall behind the hero catches him", () => {
  const w = fight();
  const b = letter(w, 0, 0, 5, "stroll");
  assert.ok(has(run(w, 0.5, tap), "ballBlocked"));
  // The hero stands before a low wall, sees the line, and steps aside.
  const a = put(active(w), -13, 7);
  b.act = "stroll";
  b.pos[0] = -13;
  b.pos[2] = 13;
  (b as { a?: number }).a = 0;
  const camera = Math.PI;
  run(w, 3, { camera }, () => b.act === "puff");
  assert.equal(w.state.warnings.length, 1);
  assert.equal(w.state.warnings[0].id, w.state.boss!.x.m0);
  run(w, 1.15, { camera });
  const l = run(w, 3, { camera, move: [-1, 0] }, () => b.act === "wedged");
  assert.ok(did(l, "crash"), "stuck in the wall");
  assert.ok(!a.cracked);
  put(a, b.pos[0], b.pos[2] + 1.2);
  run(w, 0.02);
  assert.equal(w.state.grabTarget, -2);
  assert.equal(w.state.grabs, "grab");
});

test("a door: one kick shuts it, the next opens it, and it is a wall for everybody at once", () => {
  const w = stage(-7, 1, { world: "comic" });
  const at = () => w.state.props.find((p) => p.id === "door-1")!.on;
  const block = w.ground.blocks.find((b) => b.id === "door-1")!;
  put(active(w), -5, -6.5);
  active(w).heading = -Math.PI / 2;
  run(w, 0.02);
  assert.equal(w.state.prop, "door-1", "marked");
  const c = crook(w, "sneak", -7.5, -4, "dizzy");
  const l = run(w, 0.5, tap);
  assert.ok(has(l, "propOn"));
  assert.equal(at(), 1);
  assert.ok(Math.abs(block.z + 4) < 0.01 && Math.abs(block.x + 7.3) < 0.01, "across the gutter");
  assert.ok(Math.abs(c.pos[2] + 4) > 0.7, "whoever lay there was pushed out");
  run(w, 2, {}, () => w.state.ball.state === "ready");
  put(active(w), -7, -9);
  active(w).heading = Math.PI;
  put(c, 10, 10);
  run(w, 0.02);
  assert.ok(has(run(w, 0.5, tap), "propOff"));
});

test("S and S: a kick that meets them close together ties a knot. One of them stays in jail, and the other comes back for the last round", () => {
  const w = fight(3);
  run(w, 1, tap);
  const [, , s, z] = w.state.boss!.parts!;
  for (const [l, x] of [[s, -0.4], [z, 1]] as const) {
    l.act = "sway";
    l.t = 0;
    l.pos[0] = active(w).pos[0] + x;
    l.pos[2] = active(w).pos[2] - 4;
  }
  w.state.ball.state = "ready";
  const l = run(w, 0.4, tap);
  assert.ok(did(l, "tangle"));
  assert.equal(s.act, "tangled");
  assert.equal(z.act, "tangled");
  word.carried(w, -4);
  assert.equal(z.act, "carried");
  word.thrown(w, -4);
  const stars = w.state.score.stars;
  word.jailed(w, -4);
  assert.deepEqual([s.act, z.act, w.state.boss!.x.free, w.state.boss!.x.lit], ["jailed", "back", 1, 3]);
  assert.equal(w.state.score.stars, stars + 2, "a right letter, and the trick");
  // The last one alone: he is a word of one letter, stamps, gets out of breath, and falls off his nose.
  assert.ok(did(run(w, 6, {}, () => w.state.boss!.act === "march"), "together"));
  assert.equal(z.act, "word");
  Object.assign(w.state.boss!, { act: "rest", t: 0, dur: 9, heading: Math.PI });
  put(active(w), w.state.boss!.pos[0], w.state.boss!.pos[2] + 6);
  run(w, 3, {}, () => w.state.ball.state === "ready");
  assert.ok(did(run(w, 1, tap), "apart"));
  word.jailed(w, -5);
  assert.equal(w.state.boss!.x.lit, 4);
  assert.ok(has(run(w, 4), "won"));
});

test("the right letter in jail frightens the others: they spell themselves together, one stage on", () => {
  const w = fight();
  letter(w, 0, 0, 5, "stroll");
  word.jailed(w, -2);
  assert.equal(w.state.boss!.x.lit, 1);
  const l = run(w, 5, {}, () => w.state.boss!.stage === 2);
  assert.ok(did(l, "call") && did(l, "together"));
  assert.equal(w.state.boss!.parts!.filter((p) => p.act === "word").length, 3);
});

test("a wrong letter comes out of the jail again, and nothing is lost", () => {
  const w = fight();
  const o = letter(w, 1, 0, 5, "roll");
  const { stars, caught } = w.state.score;
  putInJail(w, -3, "jail");
  assert.ok(w.state.events.some((e) => e.type === "boss" && e.what === "wrong"));
  assert.ok(!w.state.events.some((e) => e.type === "jailed"));
  run(w, 0.5);
  assert.equal(o.act, "back");
  assert.equal(w.state.target === -3 || w.state.grabTarget === -3, false, "nobody hits or lifts him in the door");
  run(w, 1.2);
  assert.ok(["roll", "wobble"].includes(o.act), "he plays on");
  assert.ok(o.pos[2] > w.ground.door.z + 2, "before the door");
  const b = w.state.boss!;
  assert.deepEqual([b.stage, b.x.lit, b.x.free, w.state.score.stars, w.state.score.caught], [1, 0, 4, stars, caught]);
  assert.ok(b.dur - b.t > 5, "time for the right one");
});

test("a wrong letter thrown while somebody holds the knot: the knot stays one", () => {
  const w = fight();
  for (const i of [2, 3]) letter(w, i, i, 5, "tangled");
  w.state.boss!.x.tangled = 1;
  word.carried(w, -4);
  putInJail(w, -3, "jail");
  assert.equal(w.state.boss!.x.tangled, 1);
  putInJail(w, -4, "jail");
  assert.deepEqual(w.state.boss!.parts!.slice(1).map((p) => p.act), ["back", "back", "back"]);
});

test("one letter for each round: a second one that is thrown in right after the first comes out again", () => {
  const w = fight();
  letter(w, 0, 0, 5, "stroll");
  const o = w.state.boss!.parts![1];
  o.act = "flying";
  putInJail(w, -2, "jail");
  assert.equal(w.state.boss!.x.lit, 1);
  run(w, 0.3);
  putInJail(w, -3, "jail");
  assert.deepEqual([o.act, w.state.boss!.x.lit, w.state.boss!.x.free, w.state.boss!.x.clean], ["back", 1, 3, 1]);
  run(w, 6, {}, () => w.state.boss!.act === "march");
  assert.deepEqual(w.state.boss!.parts!.map((p) => p.act), ["jailed", "word", "word", "word"]);
});

test("whole fights: four rounds, a letter in each, in the order of the word, and nobody hangs in the air", () => {
  for (const who of ["beginner", "slow", "holder", "planner"]) for (let seed = 1; seed <= 6; seed++) {
    const w = createWorld(setup({ world: "comic", seed, pals: 18, from: { wave: 3, bossStage: 1 } }));
    const hand = PLAYERS[who](seed), camera = createCamera(), order: string[] = [];
    let rounds = 0;
    while (w.state.time < 900 && w.state.phase !== "won" && w.state.phase !== "lost") {
      step(w, hand(w.state, camera(w.state)));
      for (const e of w.state.events) if (e.type === "boss" && e.what === "apart") rounds++;
      const parts = w.state.boss?.parts ?? [];
      for (const p of parts) if (p.act === "jailed" && !order.includes(p.id)) order.push(p.id);
      const held = parts.filter((p) => p.act === "carried").length;
      assert.ok(!held || units(w).some((u) => (u.carries ?? 0) < -1), `${who} ${seed}: a letter that nobody holds, at ${w.state.time.toFixed(0)} s`);
    }
    assert.ok(rounds >= order.length, `${who} ${seed}: ${rounds} rounds for ${order.length} letters`);
    assert.match(order.join(""), /^(b(o(s[12]){0,2})?)?$/, `${who} ${seed}`);
  }
});

test("nobody thrown for a while: they come together again, and the stage stays", () => {
  const w = fight();
  run(w, 0.8, tap);
  put(active(w), 0, 18);
  const l = run(w, 40, () => {
    active(w).mind.safe = 9;
    return {};
  }, () => w.state.boss!.act === "march");
  assert.ok(did(l, "together"));
  assert.equal(w.state.boss!.stage, 1);
});

test("a new try keeps the letters that are in jail, in the right order", () => {
  const w = createWorld(setup({ world: "comic", from: { wave: 3, bossStage: 3 }, losses: 1 }));
  run(w, 2);
  assert.deepEqual(w.state.boss!.parts!.map((p) => p.act), ["jailed", "jailed", "word", "word"]);
  assert.equal(w.state.boss!.x.lit, 2);
});

test("a hit makes him laugh longer, and he leaves a hero alone who was hit just now", () => {
  const w = fight();
  hitHero(w, active(w), "sack");
  const b = w.state.boss!;
  b.act = "march";
  b.t = 0;
  b.dur = 0;
  run(w, 6, {}, () => b.act === "lift");
  run(w, 0.2);
  const ring = w.state.warnings.find((d) => d.id === b.x.m0)!;
  const p = w.byId.get(w.state.partner!)!;
  assert.ok(Math.hypot(ring.pos[0] - p.pos[0], ring.pos[2] - p.pos[2]) < 0.5);
});

test("the thumb chooses the letter: pointed at for 0.3 s with another one within 35 degrees, he has the mark and the kick meets him, also when the press comes just after the thumb has let go", () => {
  // Side by side, one behind the other, and the meant one farther away than his neighbour.
  const rows = [[[-1.5, 7], [1.5, 7]], [[-1.2, 4.5], [1.6, 8]], [[1.2, 4.5], [-1.6, 8]], [[-2.4, 7], [0, 6], [2.4, 7]]];
  let right = 0;
  let all = 0;
  const wrong: string[] = [];
  for (const row of rows)
    for (let first = 0; first < 4; first++)
      for (let k = 0; k < row.length; k++)
        for (const wait of [0, 0.25, 1]) {
          const w = fight();
          const a = active(w);
          const ids = row.map((_, n) => (first + n) % 4);
          letter(w, ids[k], 0, 7, "skid");
          const list = w.state.boss!.parts!;
          row.forEach(([x, z], n) => {
            const l = list[ids[n]];
            // Both stand still, and a kick counts from every side.
            Object.assign(l, { act: l.id === "o" ? "wobble" : "skid", t: 0, dur: 60, heading: Math.PI });
            l.pos[0] = a.pos[0] + x;
            l.pos[2] = a.pos[2] - z;
          });
          const l = list[ids[k]];
          run(w, 0.3, () => {
            const to = Math.atan2(l.pos[0] - a.pos[0], a.pos[2] - l.pos[2]);
            return { move: [Math.sin(to) * 0.5, Math.cos(to) * 0.5], camera: 0 };
          });
          run(w, wait, { camera: 0 });
          const { target } = w.state;
          run(w, 0.9, (t) => ({ action: t < 0.1, camera: 0 }));
          all++;
          // An S walks, and the ball goes on through everyone in its way: another one may be dizzy too.
          if (target === -2 - ids[k] && (l.act === "dizzy" || l.act === "tangled")) right++;
          else wrong.push(`${l.id} of ${ids.map((i) => list[i].id)} after ${wait} s: mark on ${target}, he is ${l.act}`);
        }
  assert.ok(right >= all * 0.98, `${right} of ${all}: ${wrong.slice(0, 6).join("; ")}`);
});
