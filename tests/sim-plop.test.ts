import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input } from "../src/contract.ts";
import { hitHero } from "../src/sim/caught.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { bathroom } from "../src/sim/levels/bathroom.ts";
import { run as play } from "../src/sim/players/run.ts";
import { usePower } from "../src/sim/powers/index.ts";
import type { World } from "../src/sim/world.ts";
import { DRAINS } from "../src/worlds/bathroom.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "bathroom", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const b = (w: World) => w.state.boss!;
const part = (w: World, id: string) => b(w).parts!.find((p) => p.id === id)!;
const said = (log: Log, what: string) => log.all.filter(({ e }) => e.type === "boss" && e.what === what).length;
/** The hero stays at this place, whatever happens, and presses that. */
const stay = (w: World, p: readonly number[], seconds: number, press: Partial<Input> | ((t: number) => Partial<Input>) = {}, until?: () => boolean) =>
  run(w, seconds, (t) => { if (["idle", "move"].includes(active(w).act)) put(active(w), p[0], p[2]); return typeof press === "function" ? press(t) : press; }, until);
/** Hovers over a drain until he jumps, goes away to the chain, and he sits in it. */
const lure = (w: World, i: number) => {
  const sits = () => ["slip", "bath", "clog"].includes(b(w).act);
  run(w, 9, {}, () => b(w).act === "still" || b(w).act === "waddle");
  // Not over the other drain on his way.
  b(w).pos[0] = DRAINS[i].pos[0];
  b(w).pos[2] = DRAINS[i].pos[2] + 6.5;
  for (let n = 0; n < 6 && !sits(); n++) {
    stay(w, DRAINS[i].pos, 25, {}, () => b(w).act === "leap" || sits());
    stay(w, [0, 0, 14], 3, {}, () => b(w).act !== "leap");
  }
  run(w, 1, {}, () => b(w).act === "bath");
  assert.equal(b(w).x.drain, i);
};
const tug = (w: World, i: number, seconds = 0.5) => stay(w, DRAINS[i].chain, seconds, (t) => ({ grab: t > 0.1 && t < 0.2 }));
/** One kick at the crown. */
const crown = (w: World) => {
  run(w, 4, {}, () => b(w).act === "corked");
  assert.equal(b(w).act, "corked");
  const [x, , z] = b(w).pos;
  put(active(w), x, z + 5).heading = 0;
  run(w, 4, (t) => ({ action: t % 1.5 > 1 && t % 1.5 < 1.1 }), () => b(w).act === "shot");
  assert.equal(b(w).act, "shot");
};
const back = (w: World) => run(w, 8, {}, () => b(w).act === "still" || b(w).act === "dizzy");

test("the waves: 16 to 30 bad guys, never more than eight at once, and drains with a chain", () => {
  const { waves, idea } = bathroom[0];
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30);
  assert.ok(waves.every((v) => v.length <= 8));
  assert.ok(idea);
});

test("in the waves a pull at the chain spins everybody in that drain, and then the cistern has to fill up", () => {
  const w = stage(DRAINS[0].chain[0], DRAINS[0].chain[2], { world: "bathroom" });
  const [x, , z] = DRAINS[0].pos;
  const wet = [crook(w, "sneak", x, z), crook(w, "sneak", x + 1, z)], dry = crook(w, "sneak", x + 7, z);
  run(w, 0.6, (t) => ({ grab: t > 0.1 && t < 0.2 }));
  assert.deepEqual([...wet, dry].map((u) => u.act === "dizzy"), [true, true, false]);
  assert.equal(w.state.idea!.parts[0].act, "run");
  assert.equal(w.state.idea!.parts[1].act, "full");
  run(w, 7);
  assert.equal(w.state.idea!.parts[0].act, "full");
});

test("the show teaches: the partner pulls, no kick counts, and at its end both chains are ready", () => {
  const w = createWorld(setup({ world: "bathroom", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const what: string[] = [];
  let seconds = 0;
  while (w.state.phase !== "boss") {
    step(w, input({ action: seconds % 0.5 < 0.05, grab: seconds % 0.7 < 0.05 }));
    seconds += 1 / 60;
    if (w.state.phase === "bossIntro") for (const e of w.state.events) if (e.type === "boss") what.push(e.what);
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
  }
  assert.ok(["rise", "burst", "proud", "flush", "corked"].every((e) => what.includes(e)), what.join());
  assert.ok(!what.includes("shot"));
  assert.equal(b(w).x.left, 4);
  assert.deepEqual(["chain-1", "chain-2"].map((id) => part(w, id).act), ["full", "full"]);
});

test("the whole trick: bait, chain, crown", () => {
  const w = start(1);
  lure(w, 0);
  assert.equal(w.state.hint, "chain");
  tug(w, 0);
  assert.equal(b(w).act, "whirl");
  crown(w);
  assert.equal(b(w).x.left, 3);
  back(w);
  assert.ok(["plug-1", "plug-2"].every((id) => part(w, id).act === "in"));
});

test("the chain of the other drain does nothing, and without a chain he climbs out again", () => {
  const w = start(1);
  lure(w, 0);
  tug(w, 1);
  assert.equal(b(w).act, "bath");
  const log = run(w, 9, {}, () => b(w).act === "climb");
  assert.equal(said(log, "climb") + said(log, "flush"), 1);
  assert.equal(b(w).x.left, 4);
});

test("kicks at him are in vain, wherever he is, until only the crown looks out", () => {
  const w = start(1);
  const log = run(w, 12, (t) => { put(active(w), b(w).pos[0], b(w).pos[2] + 4.5).heading = 0; return { action: t % 1 < 0.05 }; });
  assert.ok(said(log, "pat") > 2);
  assert.equal(b(w).x.left, 4);
});

test("second bath: a drain with a plug does not swallow him, one kick pops the plug", () => {
  const w = start(2);
  assert.equal(b(w).x.left, 3);
  // The thumb alone chooses between the two plugs, also the one that is farther away.
  stay(w, [0, 0, -2], 6, {}, () => w.state.target !== null);
  for (const d of DRAINS) {
    const me = active(w), h = Math.atan2(d.pos[0], -2 - d.pos[2]);
    for (let i = 0; i < 12; i++) { put(me, 0, -2); step(w, input({ move: [Math.sin(h), -Math.cos(h)] })); }
    assert.equal(w.state.target, -2 - b(w).parts!.findIndex((p) => p.id === `plug-${DRAINS.indexOf(d) + 1}`));
  }
  stay(w, DRAINS[0].pos, 8);
  assert.equal(said(stay(w, DRAINS[0].pos, 4), "slip"), 0);
  const [x, , z] = DRAINS[0].pos;
  let popped = 0;
  for (let i = 0; i < 6 && !popped; i++) { active(w).mind.vx = 0; popped = said(run(w, 1.5, (t, v) => { put(active(v), x, z + 5).heading = 0; return { action: t > 0.2 && t < 0.25 }; }), "unplug"); }
  assert.equal(popped, 1);
  lure(w, 0);
  tug(w, 0);
  crown(w);
  assert.equal(b(w).x.left, 2);
});

test("third bath: the chain with the knot does not move and he laughs, the other drain works", () => {
  const w = start(3);
  assert.equal(b(w).x.left, 2);
  const tied = b(w).x.knot, free = 1 - tied;
  assert.ok(tied >= 0);
  lure(w, tied);
  assert.notEqual(w.state.hint, "chain");
  stay(w, DRAINS[tied].chain, 2.5, {}, () => w.state.hint === "bath");
  assert.equal(w.state.hint, "bath");
  assert.deepEqual([w.state.hintAt![0], w.state.hintAt![2]], [DRAINS[free].pos[0], DRAINS[free].pos[2]]);
  assert.equal(said(tug(w, tied), "fooled"), 1);
  assert.notEqual(b(w).act, "whirl");
  run(w, 8, {}, () => b(w).act === "still");
  lure(w, free);
  tug(w, free);
  crown(w);
  assert.equal(b(w).x.left, 1);
  // The last bath: he sticks in his paper. Then he can be lifted.
  back(w);
  lure(w, 0);
  tug(w, 0);
  run(w, 3, {}, () => b(w).act === "clog");
  assert.equal(b(w).act, "clog");
  assert.equal(w.state.hint, "paper");
  stay(w, part(w, "paper").pos, 0.5, (t) => ({ grab: t > 0.1 && t < 0.2 }));
  assert.equal(part(w, "paper").act, "torn");
  crown(w);
  back(w);
  assert.equal(b(w).act, "dizzy");
});

test("whoever waits at the drain after a hit is taken as the bait again, and is not hurt by it", () => {
  const w = start(1);
  hitHero(w, active(w), "plop");
  const log = stay(w, DRAINS[1].pos, 14, {}, () => b(w).act === "bath");
  assert.equal(b(w).act, "bath");
  assert.equal(b(w).x.drain, 1);
  assert.equal(said(log, "slip"), 1);
});

test("the ring is on the ground for at least 1.2 seconds before he lands", () => {
  const w = start(1);
  let shown = 0, least = 9, last = 0;
  run(w, 30, () => { put(active(w), 2, 8); return {}; }, () => { last = shown; shown = w.state.warnings.length ? shown + 1 / 60 : 0; if (w.state.events.some((e) => e.type === "boss" && e.what === "plop")) least = Math.min(least, last); return false; });
  assert.ok(least >= 1.2 && least < 9, `${least}`);
});

test("everybody finds the trick, and nobody wins without it", () => {
  for (const who of ["beginner", "slow", "average", "planner"]) for (const seed of [1, 2]) {
    assert.equal(play(setup({ world: "bathroom", pals: 42, seed, from: { wave: 3, bossStage: 1 } }), who, 420).end, "won", `${who} ${seed}`);
  }
  for (const who of ["none", "masher", "tapper", "holder", "circler"]) {
    assert.notEqual(play(setup({ world: "bathroom", pals: 42, seed: 3, from: { wave: 3, bossStage: 1 } }), who, 240).end, "won", who);
  }
});

test("his slide of soap: a whole row falls, also under a lid, and whoever stands beside it stays up", () => {
  const w = stage(0, 12, { world: "bathroom", team: ["plop", "sprinkle"] } as object);
  const me = active(w);
  assert.equal(me.kind, "plop");
  const row = [9, 7, 5].map((z) => crook(w, "sneak", 0, z)), side = crook(w, "sneak", 4, 8);
  me.heading = 0;
  usePower(w, me);
  run(w, 0.8);
  assert.ok(row.every((u) => u.act === "dizzy"), row.map((u) => u.act).join());
  assert.notEqual(side.act, "dizzy");
});
