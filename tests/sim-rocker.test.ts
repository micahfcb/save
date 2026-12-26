import assert from "node:assert/strict";
import { test } from "node:test";
import { CHAINS, KEYS, SPEAKER, keyUnder, keyX, type Speaker } from "../src/sim/bosses/rocker-chain.ts";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { stage as table } from "../src/sim/levels/stage.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, input, put, run, setup, stage, units, type Log } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "stage", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const said = (l: Log) => l.all.flatMap(({ e }) => (e.type === "boss" ? [e.what] : []));
const boss = (w: World) => w.state.boss!;
const speaker = (w: World, i: number) => boss(w).parts![i] as Speaker;
/** The hero stands beside this speaker, out of the way of the sound, and looks at it. */
function beside(w: World, i: number): void {
  const [x, , z] = speaker(w, i).pos;
  const side = x < -1 ? 1 : -1;
  put(active(w), x + side * 3, z + 2.4).heading = Math.atan2(-side * 3, 2.4);
}
const tap = (t: number) => ({ action: t % 1.4 < 0.05 });
/** Kicks this speaker, in peace, until it stands right. */
function turnRight(w: World, i: number): void {
  const p = speaker(w, i);
  run(w, 30, (t) => (beside(w, i), tap(t)), () => p.act === "right");
  assert.equal(p.act, "right", `speaker ${i}: ${p.act}, quarter ${p.q}`);
}
function kickHim(w: World): void {
  const b = boss(w);
  run(w, 12, {}, () => b.act === "dazed");
  assert.equal(b.act, "dazed");
  put(active(w), b.pos[0] + 2.4, b.pos[2] + 4).heading = Math.atan2(-2.4, 4);
  run(w, 6, tap, () => b.act === "hurt");
  assert.equal(b.act, "hurt");
}
const calmCrew = (w: World) => { const u = w.byId.get(boss(w).x.crew); if (u) { u.act = "dizzy"; u.t = 0; u.dur = 200; } };

test("the waves: 16 to 30 bad guys, never more than eight at once", () => {
  const waves = table[0].waves;
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30, `${waves.flat().length}`);
  assert.ok(waves.every((v) => v.length <= 8));
});

test("in the waves a kick turns the speaker with the clock, and its boom knocks over who stands before it, but no hero", () => {
  const w = stage(1.6, 6.4, { world: "stage" });
  const [p] = w.state.idea!.parts;
  const { x } = w.state.idea!;
  // It looks at the player, so the next place is to the left.
  const u = crook(w, "sneak", -5.5, 2.4);
  active(w).heading = Math.atan2(-1.6, 4);
  const l = run(w, 2, (t) => (put(u, -5.5, 2.4), { action: t < 0.05 }), () => p.act === "boom");
  assert.equal(x.q, 3);
  assert.equal(u.act, "dizzy");
  assert.ok(said(l).includes("turn") && said(l).includes("wind"));
  assert.ok(!l.all.some(({ e }) => e.type === "squashed"));
  run(w, 5, {}, () => p.act === "ready");
  assert.equal(p.act, "ready");
});

test("the show is short, turns the speaker once, and hurts nobody", () => {
  const w = createWorld(setup({ world: "stage", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let long = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") long += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.ok(["enter", "breath", "roar", "blown"].every((a) => seen.has(a)), [...seen].join());
  assert.ok(long <= 6.05, `${long}`);
  assert.equal(boss(w).x.lost, 0);
  run(w, 1);
  assert.equal(speaker(w, 0).q, CHAINS[0][0].first);
});

test("three rounds: his own voice blows him over, one kick each takes a piece of his costume, then he is lifted and the level is won", () => {
  const w = start(1);
  const b = boss(w);
  for (const n of [1, 2, 3]) {
    assert.deepEqual([b.stage, b.x.n], [n, n]);
    run(w, 3, {}, () => speaker(w, n - 1).act === "wrong");
    calmCrew(w);
    for (let i = 0; i < n; i++) turnRight(w, i);
    kickHim(w);
    assert.equal(b.x.lost, n);
    run(w, 4, {}, () => b.act === "strut" || b.act === "dizzy");
  }
  assert.equal(b.act, "dizzy");
  put(active(w), 0, -8);
  b.pos[0] = 0;
  b.pos[2] = -9;
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  assert.equal(active(w).carries, -1);
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("a kick at Larry does nothing while he sings, and a speaker that stands right cannot be turned away", () => {
  const w = start(2);
  const b = boss(w);
  turnRight(w, 1);
  const p = speaker(w, 1);
  const l = run(w, 6, (t) => (put(active(w), 0, -0.2).heading = 0, tap(t)), () => said({ all: [] } as unknown as Log).length > 0);
  assert.ok(said(l).includes("strum"), said(l).join());
  assert.equal(p.act, "right");
  assert.equal(b.x.lost, 1);
  assert.equal(b.act === "dazed", false);
});

test("the sound comes out of the first wrong speaker: the red strip begins there, stands for 1.6 seconds or more, and only it hits", () => {
  const w = start(2);
  const b = boss(w);
  run(w, 20, {}, () => b.act === "breath");
  run(w, 0.1);
  const m = w.state.warnings.find((d) => d.id === b.x.m0)!;
  assert.ok(m && m.dur >= 1.6, `${m?.dur}`);
  const p = speaker(w, 0);
  assert.ok(covers(m, p.pos[0], p.pos[2] + 5), "out of its front, to the player");
  assert.ok(!covers(m, 0, 7), "not out of the second one");
  const me = active(w);
  put(me, p.pos[0], p.pos[2] + 5);
  const l = run(w, 4, {}, () => b.act === "laugh");
  assert.ok(l.all.some(({ e }) => e.type === "squashed" && e.unit === me.id));
  // Two steps aside, and nothing happens.
  const v = start(2);
  run(v, 20, {}, () => boss(v).act === "breath");
  put(active(v), p.pos[0] - 4, p.pos[2] + 5);
  const k = run(v, 4, {}, () => boss(v).act === "laugh");
  assert.ok(!k.all.some(({ e }) => e.type === "squashed" && e.unit === active(v).id));
});

test("whoever turns a speaker while he breathes in gets a little more time", () => {
  const w = start(2);
  const b = boss(w);
  run(w, 20, {}, () => b.act === "breath" && b.dur - b.t < 1.1);
  beside(w, 0);
  const l = run(w, 1, (t) => ({ action: t < 0.05 }), () => speaker(w, 0).act === "turn");
  assert.ok(said(l).includes("hold"), said(l).join());
  assert.ok(b.dur - b.t > 1.2);
});

test("whoever only hammers the button lets the speaker spin, but never to Larry", () => {
  const w = start(1);
  let whirls = 0;
  let good = 0;
  run(w, 40, (t) => (put(active(w), 1.6, 6.4), (active(w).heading = Math.atan2(-1.6, 4)), { action: Math.round(t * 60) % 12 < 2 }), () => {
    for (const e of w.state.events) if (e.type === "boss") {
      if (e.what === "whirl") whirls++;
      if (e.what === "right") good++;
    }
    return w.state.phase !== "boss";
  });
  assert.ok(whirls >= 3 && good <= 1, `${whirls} whirled, ${good} right`);
  assert.equal(boss(w).x.lost, 0);
});

test("the thumb chooses between two speakers: the one that it points at is turned", () => {
  for (const [way, i] of [[[1, 0], 0], [[-1, 0], 1]] as const) {
    const w = start(2);
    run(w, 3, {}, () => speaker(w, 0).act === "wrong" && speaker(w, 1).act === "wrong");
    put(active(w), 3.7, 3.4).heading = i ? -Math.PI / 2 : Math.PI / 2;
    run(w, 0.25, { move: [...way] });
    run(w, 1, (t) => ({ move: t < 0.1 ? [...way] : [0, 0], action: t < 0.05 }), () => [0, 1].some((k) => speaker(w, k).act === "turn"));
    assert.equal(speaker(w, i).act, "turn", `${way}`);
    assert.equal(speaker(w, 1 - i).act, "wrong");
  }
});

test("the sign always stands at a speaker that is still wrong, and at Larry when he can be kicked", () => {
  const w = start(3);
  const hand = PLAYERS.average(5);
  const camera = createCamera();
  let turns = 0;
  for (let i = 0; i < 60 * 60 && w.state.phase === "boss"; i++) {
    step(w, hand(w.state, camera(w.state)));
    const at = w.state.hintAt;
    if (w.state.hint !== "turn" || !at) continue;
    turns++;
    const p = boss(w).parts!.find((o) => Math.hypot(o.pos[0] - at[0], o.pos[2] - at[2]) < 0.1) as Speaker;
    assert.ok(p && p.q !== p.place.right, `sign at ${at}`);
  }
  assert.ok(turns > 30, `${turns}`);
});

test("in the third round a crook leans on a right speaker and turns it back, but not when all are right", () => {
  const w = start(3);
  const b = boss(w);
  run(w, 3, {}, () => speaker(w, 2).act === "wrong");
  const u = w.byId.get(b.x.crew)!;
  u.act = "dizzy"; u.t = 0; u.dur = 40;
  turnRight(w, 2);
  u.act = "idle"; u.t = 0; b.x.rest = 0;
  put(active(w), 0, 14);
  const l = run(w, 30, () => (put(active(w), 0, 14), {}), () => speaker(w, 2).act === "turn");
  assert.ok(said(l).includes("push") && said(l).includes("pushed"), said(l).join());
  // One kick makes it good again.
  run(w, 1);
  assert.equal((speaker(w, 2).q + 1) % 4, speaker(w, 2).place.right);
  u.act = "dizzy"; u.t = 0; u.dur = 200;
  for (const i of [2, 1, 0]) if (speaker(w, i).act !== "right") turnRight(w, i);
  u.act = "idle"; b.x.rest = 0;
  run(w, 8, {}, () => b.act === "dazed");
  assert.equal(b.act, "dazed");
});

test("his slide is announced for 1.6 seconds, keeps its line at the end, and only hits in the red", () => {
  const w = start(2);
  const b = boss(w);
  run(w, 60, () => (put(active(w), 3.4, 11), {}), () => b.act === "aim");
  assert.equal(b.act, "aim");
  assert.ok(b.dur >= 1.6);
  const prey = active(w);
  b.x.prey = prey.id;
  const line = w.state.warnings.find((d) => d.id === b.x.m0)!;
  run(w, b.dur - 0.45);
  const to = [...(line.shape as { to: number[] }).to];
  put(prey, prey.pos[0] + 4, prey.pos[2]);
  const l = run(w, 3, {}, () => b.act === "back");
  assert.equal(b.act, "back");
  assert.ok(Math.hypot(b.x.dx - to[0], b.x.dz - to[2]) < 0.1);
  assert.ok(!l.all.some(({ e }) => e.type === "squashed" && e.unit === prey.id));
});

test("after a while in vain the partner turns a speaker, and the kick is left for the player", () => {
  const w = start(1);
  const b = boss(w);
  let taught = false;
  const l = run(w, 120, (t) => ({ move: [Math.sin(t * 0.7), 0.2] }), () => (taught ||= w.state.events.some((e) => e.type === "boss" && e.what === "teach")) && b.act === "dazed");
  assert.ok(taught, said(l).slice(-8).join());
  assert.equal(b.act, "dazed");
  assert.equal(b.x.lost, 0);
});

test("the piano in the floor says one note for each key, in the waves and in the fight", () => {
  for (const w of [stage(0, 13, { world: "stage" }), start(1)]) {
    const keys: number[] = [];
    for (let i = 0; i < KEYS.n; i++) {
      put(active(w), keyX(i), KEYS.z);
      run(w, 0.1, () => (put(active(w), keyX(i), KEYS.z), {}), () => { for (const e of w.state.events) if (e.type === "boss" && e.what === "key") keys.push(keyUnder(e.pos!)); return false; });
    }
    assert.deepEqual(keys, [0, 1, 2, 3, 4, 5, 6, 7]);
  }
});

test("his wall of sound as a hero sweeps up to four crooks on one heap", () => {
  const w = stage(3.4, 12, { world: "stage", team: ["rocker", "lamine"], pals: 5 });
  active(w).heading = 0;
  const c = [[3, 8], [4.2, 7], [2.6, 6], [4, 4.6]].map(([x, z]) => crook(w, "sneak", x, z));
  run(w, 2, (t) => ({ action: t < 0.05 }));
  assert.ok(c.filter((u) => u.act === "dizzy" || u.act === "stuck").length >= 3, c.map((u) => u.act).join());
  const x = c.map((u) => u.pos[2]);
  assert.ok(Math.max(...x) - Math.min(...x) < 2.5);
  assert.equal(w.state.powers?.length ?? 0, 0);
});

test("the speakers never touch, and a hero can walk between them", () => {
  for (const chain of CHAINS) for (const a of chain) for (const b of chain) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > SPEAKER.r * 2 + 2);
});

test("an average player wins with every team", () => {
  for (const team of [undefined, ["lamine", "sprinkle"], ["rocker", "lamine", "sprinkle"], ["octopus", "word"], ["sock", "ghost"]] as const) {
    const w = createWorld(setup({ world: "stage", pals: 42, seed: 3, ...(team && { team: [...team] }) }));
    const hand = PLAYERS.average(3);
    const camera = createCamera();
    while (w.state.time < 600 && w.state.phase !== "lost" && w.state.phase !== "won") step(w, hand(w.state, camera(w.state)));
    assert.equal(w.state.phase, "won", `${team}: wave ${w.state.wave}, stage ${w.state.boss?.stage}`);
    assert.ok(units(w).length > 0);
  }
});

test("nobody is out of his reach: he slides to somebody far away too, and jumps over the speaker on his way", () => {
  const w = start(2);
  const b = boss(w);
  let high = 0;
  let met = false;
  run(w, 40, {}, () => {
    put(active(w), 0, 15);
    if (b.act === "aim") met ||= w.state.warnings.some((d) => covers(d, 0, 15));
    if (b.act === "slide" && Math.abs(b.pos[2] - speaker(w, 1).pos[2]) < 0.6) high = Math.max(high, b.pos[1]);
    return b.act === "back";
  });
  assert.equal(b.act, "back");
  assert.ok(met && b.pos[2] > 14.5 && b.pos[1] === 0, `ends at ${b.pos}`);
  assert.ok(high > SPEAKER.h, `${high.toFixed(1)} over the speaker`);
});
