import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { snowglobe } from "../src/sim/levels/snowglobe.ts";
import { PRESENT } from "../src/sim/powers/gift.ts";
import { active, setAct, units, type World } from "../src/sim/world.ts";
import { gift as signs } from "../src/ui/bosses/gift.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "snowglobe", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 60) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
/** Points at a box with the stick, waits for the mark on it, and kicks. */
function kickBox(w: World, i: number): void {
  const b = until(w, "guess");
  const p = b.parts![i].pos;
  const h = b.x.turn;
  put(active(w), p[0] - Math.sin(h) * 3, p[2] + Math.cos(h) * 3).heading = h;
  let marked = 0;
  run(w, 3, () => ({ action: w.state.target === -2 - i && ++marked > 5 && marked < 12, move: w.state.target === -2 - i ? [0, 0] : [0, 1], camera: h }), () => b.act !== "guess");
}

test("the waves: 17 bad guys and the ones in the presents, never more than six at once", () => {
  const waves = snowglobe[0].waves;
  assert.ok(waves.every((v) => v.length <= 6));
  const w = createWorld(setup({ world: "snowglobe" }));
  while (w.state.phase !== "wave") step(w, input());
  assert.equal(w.state.idea!.parts!.length, 3);
  assert.equal([0, 1, 2].filter((i) => w.state.idea!.x[`in${i}`]).length, 1);
});

test("a present in the waves: kicked, it lets a dizzy bad guy out, and nobody has to find him", () => {
  for (const kicks of [true, false]) {
    const w = createWorld(setup({ world: "snowglobe" }));
    while (w.state.phase !== "wave") step(w, input());
    for (const u of units(w)) if (u.side === "crook") { put(u, 19, 14); u.act = "stuck"; u.dur = 99; }
    const i = [0, 1, 2].findIndex((k) => w.state.idea!.x[`in${k}`]);
    const p = w.state.idea!.parts![i].pos;
    const before = units(w).length;
    if (kicks) put(active(w), p[0], p[2] + 4).heading = 0;
    run(w, kicks ? 2 : 26, (t) => ({ action: kicks && t > 0.5 && t < 0.6 }), () => units(w).length > before);
    assert.equal(units(w).length, before + 1);
    assert.equal(units(w).at(-1)!.act === "dizzy", kicks);
    assert.equal(w.state.left, 5);
  }
});

test("the show is harmless, about six seconds long, and leaves nothing behind", () => {
  const w = createWorld(setup({ world: "snowglobe", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let long = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") long += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.ok(["call", "shut", "dance", "guess", "found"].every((a) => seen.has(a)));
  assert.ok(long < 6.8, `${long}`);
  assert.deepEqual([w.state.boss!.x.demo, w.state.boss!.x.left], [0, 3]);
  assert.ok(w.state.boss!.parts!.every((p) => p.act === "none"));
});

test("three layers: the right box each time, then he is dizzy and can be lifted", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const [left, boxes] of [[3, 3], [2, 4], [1, 5]]) {
    until(w, "guess");
    assert.deepEqual([b.x.left, b.x.n], [left, boxes]);
    kickBox(w, b.x.home);
    assert.equal(b.act, "found");
    assert.equal(b.x.left, left - 1);
  }
  until(w, "dizzy", 4);
});

test("a wrong box: a snowball with a fair warning, no layer is lost, and the next dance is shorter", () => {
  const w = start(1);
  const b = w.state.boss!;
  until(w, "guess");
  kickBox(w, (b.x.home + 1) % b.x.n);
  assert.equal(b.act, "fooled");
  assert.equal(b.x.left, 3);
  assert.equal(w.state.warnings.length, 1);
  assert.ok(w.state.warnings[0].dur >= 1.2);
  assert.equal(w.state.warnings[0].shape.kind, "line");
  until(w, "dance", 5);
  assert.equal(b.x.tries, 1);
  until(w, "guess");
});

test("whoever waits is helped: he giggles, peeps out, and at last only his box is marked", () => {
  const w = start(2);
  const b = until(w, "guess");
  const clues: number[] = [];
  run(w, 11, () => { if (clues.at(-1) !== b.x.clue) clues.push(b.x.clue); return input(); }, () => b.x.clue === 3);
  assert.deepEqual(clues.slice(-3), [0, 1, 2]);
  run(w, 0.1);
  assert.equal(w.state.hint, "here");
  assert.equal(w.boss!.spots!(w).length, 1);
});

test("hammering the button only makes them dance on", () => {
  const w = start(1);
  const b = w.state.boss!;
  let opened = 0;
  run(w, 60, (t) => { if (b.act === "fooled" || b.act === "found") opened++; return { action: Math.floor(t * 8) % 2 === 0 }; });
  assert.equal(b.x.left, 3);
  assert.equal(opened, 0);
});

test("every hint of his has words of at most four, and a tip for each loss", () => {
  for (const h of ["watch", "pick", "here"]) assert.ok(signs.hints[h].line.split(" ").length <= 4);
  for (const t of ["gift", "snowball"]) assert.ok(signs.tips![t].length >= 2);
});

test("his power: a small present flies over a lid and ties up all who stand near, but at most four", () => {
  const w = stage(0, 6, { world: "snowglobe", team: ["gift", "lamine", "sprinkle"] });
  assert.equal(active(w).kind, "gift");
  const all = [[0, 1], [-1.2, 1], [1.2, 1], [-0.6, -0.2], [0.6, -0.2]].map(([x, z]) => crook(w, "shield", x, z));
  // They stand still behind their lids.
  for (const c of all) setAct(c, "rest", 99);
  w.state.left = all.length;
  // The presents of the level are far away.
  for (const p of w.state.idea!.parts!) p.pos[2] = -18;
  run(w, 0.4);
  assert.equal(w.state.button, "power");
  run(w, 2, (t) => ({ action: t < 0.1 }), () => all.some((c) => c.act === "dizzy"));
  assert.equal(all.filter((c) => c.act === "dizzy").length, PRESENT.many);
});
