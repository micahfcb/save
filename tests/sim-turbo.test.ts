import assert from "node:assert/strict";
import { test } from "node:test";
import { FORKS } from "../src/sim/bosses/turbo-track.ts";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { racetrack } from "../src/sim/levels/racetrack.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, input, put, run, setup, stage, units, type Log } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "racetrack", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const said = (l: Log) => l.all.flatMap(({ e }) => (e.type === "boss" ? [e.what] : []));
/** The hero stands south of this switch and looks at it. */
const beside = (w: World, i: number) => (put(active(w), FORKS[i].at[0], FORKS[i].at[1] + 4).heading = 0);
/** Waits for the moment when a kick counts, and kicks once. */
function flip(w: World, i: number): void {
  const p = w.state.boss!.parts![i];
  run(w, 40, () => (beside(w, i), {}), () => p.act === "now");
  assert.equal(p.act, "now");
  run(w, 2.5, (t) => ({ action: t < 0.05 }), () => p.act !== "now");
  assert.equal(p.act, "set");
}
function kickHim(w: World): void {
  const b = w.state.boss!;
  run(w, 12, {}, () => b.act === "flat");
  assert.equal(b.act, "flat");
  put(active(w), b.pos[0], b.pos[2] + 4).heading = 0;
  run(w, 5, (t) => ({ action: t % 1.4 < 0.05 }), () => b.act === "hit");
  assert.equal(b.act, "hit");
}

test("the waves: 16 to 30 bad guys, never more than eight at once", () => {
  const waves = racetrack[0].waves;
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30, `${waves.flat().length}`);
  assert.ok(waves.every((v) => v.length <= 8));
});

test("the wind-up cart hurts nobody, and turned aside it rushes through the middle and knocks a crook down", () => {
  const w = stage(-4.6, -2.1, { world: "racetrack" });
  const [p, c] = w.state.idea!.parts;
  const u = crook(w, "sneak", 1.5, -5);
  // It drives through the hero: nothing.
  run(w, 14, () => (put(active(w), 0, -8.5), {}), () => w.state.phase !== "wave");
  assert.equal(active(w).act, "idle");
  put(u, 1.5, -5);
  run(w, 14, () => (put(active(w), -4.6, -2.1), (active(w).heading = 0), put(u, 1.5, -5), {}), () => p.act === "now");
  const l = run(w, 2, (t) => (put(u, 1.5, -5), { action: t < 0.05 }), () => p.act === "set");
  assert.ok(said(l).includes("set"));
  const m = run(w, 6, () => (u.act === "dizzy" ? {} : (put(u, 1.5, -5), {})), () => c.act === "boing");
  assert.equal(u.act, "dizzy");
  assert.ok(said(m).includes("cart") && said(m).includes("boing"));
  run(w, 8, {}, () => c.act === "lap");
  assert.deepEqual([c.act, p.act], ["lap", "wait"]);
});

test("the show turns the switch once, is harmless, and leaves nothing behind", () => {
  const w = createWorld(setup({ world: "racetrack", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  while (w.state.phase !== "boss") {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.ok(["turnoff", "crash", "flat"].every((a) => seen.has(a)), [...seen].join());
  assert.equal(w.state.boss!.x.lost, 0);
});

test("three rounds: the arrow, the tires or the car wash, no follow-up kicks, then he is lifted and the level is won", () => {
  const w = start(1);
  const b = w.state.boss!;
  flip(w, 0);
  run(w, 14, {}, () => b.act === "hit");
  assert.equal(b.act, "hit");
  run(w, 3, {}, () => b.act === "roll");
  assert.deepEqual([b.stage, b.x.lost], [2, 1]);
  flip(w, 1);
  const l = run(w, 10, {}, () => b.act === "flat");
  assert.ok(said(l).includes("wash"));
  run(w, 14, {}, () => b.act === "hit");
  assert.equal(b.act, "hit");
  run(w, 3, {}, () => b.act === "roll");
  assert.equal(b.stage, 3);
  // The ramp stands before the one, and the crook at the other. He goes to sleep.
  run(w, 30, {}, () => b.act === "lap");
  const u = w.byId.get(b.x.crew)!;
  u.act = "dizzy";
  u.t = 0;
  u.dur = 90;
  flip(w, b.x.ramp === 1 ? 1 : 0);
  run(w, 14, {}, () => b.act === "hit");
  assert.equal(b.act, "hit");
  run(w, 3, {}, () => b.act === "dizzy");
  put(active(w), 0, -8);
  b.pos[0] = 0;
  b.pos[2] = -9;
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  assert.equal(active(w).carries, -1);
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("nothing stops him on the track: a kick at the car is a pat, and a kick too early lets the arrow jump back", () => {
  const w = start(1);
  const b = w.state.boss!;
  run(w, 20, {}, () => b.act === "lap" && b.x.hold === 0 && b.parts![0].act === "wait");
  beside(w, 0);
  const l = run(w, 1, (t) => ({ action: t < 0.05 }));
  assert.ok(said(l).includes("early"), said(l).join());
  assert.notEqual(b.act, "turnoff");
  assert.equal(b.parts![0].act === "set", false);
});

test("whoever only hammers the button turns the arrow right round", () => {
  let turned = 0;
  let whirls = 0;
  const w = start(1);
  run(w, 40, (t) => (beside(w, 0), { action: Math.round(t * 60) % 12 < 2 }), () => {
    for (const e of w.state.events) if (e.type === "boss") {
      if (e.what === "set") turned++;
      if (e.what === "whirl" || e.what === "early") whirls++;
    }
    return w.state.phase !== "boss";
  });
  assert.ok(whirls >= 3 && turned <= 1, `${turned} set, ${whirls} whirled`);
});

test("in the second round a crook turns the arrow back, until he is dizzy", () => {
  const w = start(2);
  const b = w.state.boss!;
  const u = w.byId.get(b.x.crew)!;
  run(w, 20, {}, () => Math.hypot(u.pos[0] - FORKS[0].at[0], u.pos[2] - FORKS[0].at[1]) < 2);
  assert.ok(Math.hypot(u.pos[0] - FORKS[0].at[0], u.pos[2] - FORKS[0].at[1]) < 2);
  for (let i = 0; i < 60 * 15; i++) {
    step(w, input());
    if (Math.hypot(u.pos[0] - FORKS[0].at[0], u.pos[2] - FORKS[0].at[1]) < 2) assert.notEqual(b.parts![0].act, "now");
  }
  u.act = "dizzy";
  u.t = 0;
  u.dur = 90;
  run(w, 20, {}, () => b.parts![0].act === "now");
  assert.equal(b.parts![0].act, "now");
});

test("in the third round he jumps over the switch with the ramp, and the ramp changes its place in each lap", () => {
  const w = start(3);
  const b = w.state.boss!;
  const seen = new Set<number>();
  let high = 0;
  for (let i = 0; i < 60 * 40; i++) {
    step(w, input());
    seen.add(b.x.ramp);
    if (b.act === "lap") high = Math.max(high, b.pos[1]);
    if (b.x.ramp) assert.notEqual(b.parts![b.x.ramp - 1].act, "now");
  }
  assert.deepEqual([...seen].sort(), [1, 2]);
  assert.ok(high > 2);
});

test("his dash is announced for 1.6 seconds, keeps its line at the end, and only hits in the red", () => {
  const w = start(2);
  const b = w.state.boss!;
  run(w, 40, {}, () => b.act === "rev");
  put(active(w), b.pos[0] - 2, b.pos[2] + 7);
  assert.equal(b.act, "rev");
  assert.ok(b.dur >= 1.6);
  const line = w.state.warnings.find((d) => d.id === b.x.m0)!;
  const prey = active(w);
  b.x.prey = prey.id;
  run(w, b.dur - 0.45);
  assert.ok(covers(line, prey.pos[0], prey.pos[2], 1), "through whom he looks at");
  const to = [...(line.shape as { to: number[] }).to];
  // One step aside in the last moment.
  const side = b.heading + Math.PI / 2;
  put(prey, prey.pos[0] + Math.sin(side) * 3.4, prey.pos[2] - Math.cos(side) * 3.4);
  const l = run(w, 3, {}, () => b.act === "join");
  assert.equal(b.act, "join");
  assert.ok(Math.hypot(b.x.dx - to[0], b.x.dz - to[2]) < 0.1);
  assert.ok(!l.all.some(({ e }) => e.type === "squashed" && e.unit === prey.id));
  assert.equal(w.state.warnings.length, 0);
});

test("after a while in vain the partner turns the switch, and the kick is left for the player", () => {
  const w = start(1);
  const b = w.state.boss!;
  let taught = false;
  const l = run(w, 90, (t) => ({ move: [Math.sin(t * 0.7), 0.2] }), () => (taught ||= w.state.events.some((e) => e.type === "boss" && e.what === "teach")) && b.act === "flat");
  assert.ok(taught, said(l).slice(-8).join());
  assert.equal(b.act, "flat");
  assert.equal(b.x.lost, 0);
  assert.equal(b.x.trapped, 0);
  kickHim(w);
});

test("the zigzag of the hero goes through three crooks", () => {
  const w = stage(0, 9, { world: "racetrack", team: ["turbo", "lamine"], pals: 5 });
  const c = [[0, 5], [2.5, 3], [0, 0.5]].map(([x, z]) => crook(w, "sneak", x, z));
  run(w, 2, (t) => ({ action: t < 0.05 }));
  assert.ok(c.every((u) => u.act !== "idle" && u.side === "crook"), c.map((u) => u.act).join());
  assert.equal(w.state.powers?.length ?? 0, 0);
});

test("an average player wins with every team", () => {
  for (const team of [undefined, ["lamine", "sprinkle"], ["turbo", "lamine", "sprinkle"], ["octopus", "word"], ["sock", "ghost"]] as const) {
    const w = createWorld(setup({ world: "racetrack", pals: 42, seed: 3, ...(team && { team: [...team] }) }));
    const hand = PLAYERS.average(3);
    const camera = createCamera();
    while (w.state.time < 600 && w.state.phase !== "lost" && w.state.phase !== "won") step(w, hand(w.state, camera(w.state)));
    assert.equal(w.state.phase, "won", `${team}: wave ${w.state.wave}, stage ${w.state.boss?.stage}`);
    assert.ok(units(w).length > 0);
  }
});
