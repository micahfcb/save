import assert from "node:assert/strict";
import { test } from "node:test";
import { CATCH } from "../src/sim/bosses/cheese-ball.ts";
import { THINGS } from "../src/sim/bosses/cheese.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { SHOCK, snowbowl } from "../src/sim/levels/snowbowl.ts";
import { units, type World } from "../src/sim/world.ts";
import { END } from "../src/worlds/snowbowl.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const start = (bossStage: number, more: object = {}) => {
  const w = createWorld(setup({ world: "snowbowl", pals: 5, from: { wave: 3, bossStage: bossStage as 1 }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const said = (l: Log) => l.all.flatMap(({ e }) => (e.type === "boss" ? [e.what] : []));
const ball = (w: World) => w.state.boss!.parts![0];
/** The hero waits in the ring until he has it. */
function catchIt(w: World): Log {
  const b = w.state.boss!;
  const l = run(w, 12, () => (b.x.ring && put(active(w), b.x.gox, b.x.goz), {}), () => ball(w).act === "held");
  assert.equal(ball(w).act, "held");
  return l;
}
const score = (w: World) => run(w, 1, () => (put(active(w), 6, END.middle), {}), () => w.state.boss!.act === "rage");

test("the waves: 16 to 30 bad guys, never more than eight at once", () => {
  const waves = snowbowl[0].waves;
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30, `${waves.flat().length}`);
  assert.ok(waves.every((v) => v.length <= 8));
});

test("in the waves the ball is picked up by walking over it, and a touchdown knocks down everybody near", () => {
  const w = stage(0, 12, { world: "snowbowl" });
  const p = w.state.idea!.parts![0];
  assert.equal(p.act, "loose");
  const near = crook(w, "sneak", 3, END.z - 1);
  const far = crook(w, "sneak", 0, END.middle + SHOCK.r + 4);
  const l = run(w, 1, () => (p.act === "loose" && put(active(w), p.pos[0], p.pos[2]), {}), () => p.act === "held");
  assert.ok(said(l).includes("pick"));
  const m = run(w, 1, () => (put(active(w), 0, END.middle), {}), () => p.act !== "held");
  assert.ok(said(m).includes("touchdown"));
  assert.equal(near.act, "dizzy");
  assert.notEqual(far.act, "dizzy");
  run(w, SHOCK.again + 3, {}, () => p.act === "loose");
  assert.equal(p.act, "loose");
});

test("the show takes at most six seconds: he throws, the partner catches, runs past a biscuit and scores", () => {
  const w = createWorld(setup({ world: "snowbowl", pals: 5, from: { wave: 3, bossStage: 1 } }));
  while (w.state.phase !== "bossIntro") step(w, input());
  const from = w.state.time;
  const l = run(w, 8, {}, () => w.state.phase === "boss");
  assert.ok(w.state.time - from <= 6.1, `${w.state.time - from}`);
  const s = said(l);
  assert.deepEqual(["wind", "throw", "catch", "dive", "touchdown"].filter((x) => s.includes(x)), ["wind", "throw", "catch", "dive", "touchdown"]);
  assert.equal(w.state.boss!.x.left, THINGS);
});

test("whoever stands in the ring catches the pass, and whoever does not finds the ball in the snow", () => {
  const w = start(1);
  assert.ok(said(catchIt(w)).includes("catch"));
  const v = start(1);
  const l = run(v, 8, () => (put(active(v), 11, 13), {}), () => ball(v).act === "loose");
  assert.ok(said(l).includes("land"));
  assert.equal(v.state.hint, "fetch");
  put(active(v), ball(v).pos[0] + CATCH.pick * 0.8, ball(v).pos[2]);
  step(v, input());
  assert.equal(ball(v).act, "held");
});

test("four touchdowns, each with one fine thing less, and then he is dizzy", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (let i = 1; i <= THINGS; i++) {
    catchIt(w);
    assert.equal(w.state.hint, "run");
    assert.ok(w.state.hintAt![2] < END.z);
    score(w);
    assert.equal(b.x.left, THINGS - i);
    assert.equal(b.parts!.filter((p) => p.id === "biscuit" && p.act !== "none").length, [2, 2, 3, 2][i - 1]);
    run(w, 4, {}, () => b.act !== "rage");
  }
  assert.equal(b.act, "dizzy");
});

test("a biscuit warns, and its tackle costs no heart: the hero falls, and the ball jumps away", () => {
  const w = start(1);
  const b = w.state.boss!;
  catchIt(w);
  const hearts = active(w).cracked;
  const l = run(w, 12, () => (active(w).act === "squashed" ? {} : (put(active(w), 0, 0), {})), () => ball(w).act !== "held");
  const s = said(l);
  assert.ok(s.includes("dive") && s.includes("tackle") && s.includes("drop"), s.join());
  assert.equal(active(w).cracked, hearts);
});

test("the biscuits do nothing to who has not got the ball, and a kick makes them see stars", () => {
  const w = start(1);
  const b = w.state.boss!;
  const m = b.parts![1];
  run(w, 3, () => (put(active(w), 11, 13), {}), () => ball(w).act === "air");
  const l = run(w, 3, (t) => (put(active(w), m.pos[0], m.pos[2] + 4).heading = 0, { action: t % 1.2 < 0.05 }), () => m.act === "conk");
  assert.equal(m.act, "conk");
  assert.ok(!said(l).includes("dive"));
});

test("a kick at the piles of snow makes a way", () => {
  const w = start(2);
  const b = w.state.boss!;
  run(w, 3, {}, () => b.parts![4].act === "sit");
  const p = b.parts![4];
  const l = run(w, 5, (t) => (put(active(w), p.pos[0], p.pos[2] + 3).heading = 0, { action: t % 1.2 < 0.05 }), () => p.act !== "sit");
  assert.ok(said(l).includes("puff"), said(l).join());
});

test("in stage 4 he jumps at who has the ball, after a warning of at least 1.2 s", () => {
  const w = start(4);
  const b = w.state.boss!;
  catchIt(w);
  run(w, 8, () => (put(active(w), 0, 4), {}), () => b.act === "leap");
  assert.equal(b.act, "leap");
  let t = 0;
  const l = run(w, 4, () => (t += 1 / 60, put(active(w), 0, 4), {}), () => b.act === "flat");
  assert.ok(t >= 1.2, `${t}`);
  assert.ok(said(l).includes("thud"));
});

test("kicks at his belly do nothing", () => {
  const w = start(1);
  const b = w.state.boss!;
  run(w, 6, (t) => (put(active(w), b.pos[0], b.pos[2] + 3).heading = 0, { action: t % 1.2 < 0.05 }), () => false);
  assert.equal(b.x.left, THINGS);
});

test("after a long time in vain the biscuits take a nap, and the partner waits in the end zone", () => {
  const w = start(1);
  const b = w.state.boss!;
  run(w, 120, (t) => (put(active(w), 13, 14), { move: [t % 2 < 1 ? 0.5 : -0.5, 0] }), () => b.x.teach > 0);
  assert.ok(b.x.teach > 0);
  run(w, 6, () => (put(active(w), 13, 14), {}), () => false);
  assert.ok(b.parts!.slice(1, 3).every((p) => p.act === "nap" || p.act === "conk"));
  assert.ok(units(w).some((u) => u.side === "hero" && u.id !== w.state.active && u.pos[2] < END.z + 1));
});
