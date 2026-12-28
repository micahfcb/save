import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { rattle } from "../src/sim/bosses/rattle.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf, hyp } from "../src/sim/math.ts";
import { standing, type Toy } from "../src/sim/rattle.ts";
import { active, flatDist, setAct, type World } from "../src/sim/world.ts";
import { input, put, run, setup, stage, crook } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, losses = 0) => {
  const w = createWorld(setup({ world: "rattlereef", pals: 5, from: { wave: 3, bossStage }, losses }));
  run(w, 8, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};

const shark = (w: World) => {
  const b = w.state.boss!;
  assert.ok(b.parts);
  return b as typeof b & Toy;
};

const named = (log: ReturnType<typeof run>) => log.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
const throwsRattle = (w: World, i = 0, side: "behind" | "front" = "behind") => {
  const b = shark(w), p = b.parts[i].pos, back = standing(b, i);
  const from: V3 = side === "behind" ? back : [2 * p[0] - back[0], 0, 2 * p[2] - back[2]];
  put(active(w), from[0], from[2]).heading = headingOf(p[0] - from[0], p[2] - from[2]);
  w.kick.id++;
  return rattle.ball(w, from[0], from[2], p[0], p[2]);
};

test("the first meeting shows the rattle, the pursuit and the net without danger", () => {
  const w = createWorld(setup({ world: "rattlereef", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen: string[] = [], acts = new Set<string>();
  let intro = 0;
  for (let i = 0; i < 8 * 60 && w.state.phase !== "boss"; i++) {
    step(w, input());
    if (w.state.phase === "bossIntro") intro += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.push(e.what);
    if (w.state.boss) acts.add(w.state.boss.act);
  }
  assert.equal(w.state.phase, "boss");
  assert.ok(intro > 5 && intro <= 6.1);
  assert.deepEqual(seen.filter((n) => ["sent", "hear", "goal", "stuck"].includes(n)), ["sent", "hear", "goal", "stuck"]);
  assert.ok(acts.has("thread"));
});

test("a retry skips the show and starts with the same parts and timing", () => {
  for (const n of [1, 2, 3] as const) {
    const again = start(n, 1), first = start(n);
    assert.ok(again.state.time <= 3);
    assert.deepEqual(shark(again).parts, shark(first).parts);
    assert.equal(shark(again).dur, shark(first).dur);
  }
});

test("the marked rattle can be kicked with normal controls and the shark crosses the net opening", () => {
  const w = start(1), b = shark(w), p = b.parts[0].pos;
  const [x, , z] = standing(b);
  put(active(w), x, z).heading = headingOf(p[0] - x, p[2] - z);
  run(w, 0.1);
  assert.equal(w.state.target, -2);
  assert.equal(w.boss!.hint(w)?.hint, "rattle");
  const kick = named(run(w, 4, (t) => ({ action: t >= 0.05 && t < 0.15 }), () => b.act === "stuck"));
  assert.deepEqual(kick.filter((n) => ["sent", "hear", "goal", "stuck"].includes(n)), ["sent", "hear", "goal", "stuck"]);
  assert.equal(b.parts[1].act, "full");
  const d = flatDist(b.pos, b.parts[1].pos);
  assert.ok(d > 1 && d < 1.3);
});

test("a direct kick or a rattle sent the wrong way gives no damage", () => {
  const w = start(1), b = shark(w), [x, , z] = b.pos;
  assert.equal(rattle.ball(w, x - 1, z, x, z), "blocked");
  assert.equal(throwsRattle(w, 0, "front"), "hit");
  assert.equal(b.x.into, 0);
  assert.equal(b.act, "follow");
  const wait = named(run(w, 8, {}, () => b.parts[0].act === "lies"));
  assert.ok(wait.includes("rings") && wait.includes("back"));
  assert.ok(!wait.includes("stuck"));
  assert.equal(b.stage, 1);
});

test("three kicks while he is in the net leave him dizzy and liftable", () => {
  const w = start(1), b = shark(w);
  for (const n of [1, 2, 3]) {
    assert.equal(b.stage, n);
    assert.equal(throwsRattle(w, n === 3 ? 2 : 0), "hit");
    assert.equal(b.x.into, 1);
    run(w, 5, {}, () => b.act === "stuck");
    assert.equal(b.act, "stuck");
    const [x, , z] = b.pos;
    assert.equal(rattle.bomb(w, x, z, 2), true);
    run(w, 0.95);
  }
  assert.equal(b.act, "dizzy");
  assert.equal(rattle.grab(b.pos[0], b.pos[2], 1.5, w), -1);
});

test("stage two clams rattle and distract him until a real toy interrupts", () => {
  const w = start(2), b = shark(w);
  const heard = named(run(w, 7, {}, () => b.act === "listen"));
  assert.ok(heard.includes("clam"));
  assert.equal(b.parts[b.x.clam].act, "rattle");
  const shell = b.x.clam;
  assert.equal(throwsRattle(w), "hit");
  assert.equal(b.act, "follow");
  assert.equal(b.parts[shell].act, "sleep");
});

test("stage three has a spare rattle and a moving hoop in dark water", () => {
  const w = start(3), b = shark(w);
  const old = [...b.parts[1].pos] as V3;
  run(w, 1);
  assert.ok(b.x.dark > 0);
  assert.ok(flatDist(old, b.parts[1].pos) > 1);
  assert.equal(b.parts[2].act, "lies");
  assert.equal(throwsRattle(w, 2), "hit");
  const here = [...b.parts[1].pos] as V3;
  run(w, 0.6);
  assert.deepEqual(here, b.parts[1].pos);
});

test("an attack telegraphs a splash at least 1.4 seconds ahead and can be interrupted", () => {
  const w = start(1), b = shark(w);
  run(w, 8, {}, () => b.act === "aim");
  const d = w.state.warnings.find((x) => x.id === b.x.m0);
  assert.ok(d && d.dur >= 1.4);
  assert.equal(throwsRattle(w), "hit");
  assert.equal(w.state.warnings.length, 0);
  assert.equal(b.act, "follow");
});

test("the partner demonstrates a rattle after a stalled attempt", () => {
  const w = start(1), b = shark(w);
  b.t = b.dur;
  b.x.vain = b.x.due;
  const heard = named(run(w, 7, (t) => ({ move: t % 1 < 0.15 ? [0.2, 0] : [0, 0] }), () => b.act === "stuck"));
  assert.ok(heard.includes("teach"));
  assert.ok(heard.includes("sent"));
  assert.equal(b.act, "stuck");
});

test("the wave rattle gathers awake crooks at the hoop and does not need a hit on the shark", () => {
  const w = stage(0, 9, { world: "rattlereef" });
  const idea = w.state.idea as Toy;
  const hoop = idea.parts[1].pos;
  const one = crook(w, "shield", hoop[0] - 1.8, hoop[2] + 2);
  const far = crook(w, "sneak", 15, 8);
  setAct(one, "rest", 99);
  setAct(far, "rest", 99);
  w.state.left = 2;
  const [x, , z] = standing(idea);
  put(active(w), x, z).heading = headingOf(idea.parts[0].pos[0] - x, idea.parts[0].pos[2] - z);
  run(w, 1.25);
  const met = named(run(w, 3, (t) => ({ action: t < 0.12 })));
  assert.ok(met.includes("caught"));
  assert.ok(flatDist(one.pos, hoop) < 2);
  assert.notEqual(far.act, "dizzy");
  assert.ok(flatDist(far.pos, hoop) > 8);
});

test("the hero power calls up to four crooks through their lids and leaves others alone", () => {
  const w = stage(0, 16, { team: ["rattle", "lamine", "sprinkle"] });
  const places = [[0, 12], [-1.6, 11.9], [1.7, 11.7], [0, 9.6], [0, 8.9]] as const;
  const targets = places.map(([x, z]) => crook(w, "shield", x, z));
  for (const c of targets) {
    setAct(c, "hunt");
    c.heading = Math.PI;
  }
  w.state.left = targets.length;
  const log = run(w, 1.6, (t) => ({ action: t < 0.1 }));
  const end = log.all.flatMap(({ e }) => e.type === "power" && e.what === "end" ? [e.hits] : []);
  assert.deepEqual(end, [4]);
  const called = targets.filter((c) => c.act === "dizzy");
  assert.equal(called.length, 4);
  const zs = called.map((c) => c.pos[2]);
  assert.ok(Math.max(...zs) - Math.min(...zs) < 0.8);
  assert.ok(called.every((c) => hyp(c.pos[0], c.pos[2] - 12) < 3.8));
});
