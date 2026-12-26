import assert from "node:assert/strict";
import { test } from "node:test";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { pool } from "../src/sim/levels/pool.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import type { World } from "../src/sim/world.ts";
import { PUMPS } from "../src/worlds/pool.ts";
import { active, crook, input, put, run, setup, stage, units, type Log } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 = 1, more: object = {}) => {
  const w = createWorld(setup({ world: "pool", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const said = (l: Log) => l.all.flatMap(({ e }) => (e.type === "boss" ? [e.what] : []));
/** The played hero is put on this pump. */
const on = (w: World, i: number) => put(active(w), w.state.boss!.parts![i].pos[0], w.state.boss!.parts![i].pos[2]);
/** The whole trick: pump, switch, other pump. */
function blow(w: World, first = 0): void {
  const b = w.state.boss!;
  run(w, 8, {}, () => ["still", "waddle"].includes(b.act));
  on(w, first);
  run(w, 0.4);
  const id = active(w).id;
  run(w, 0.6, (t) => ({ swap: t < 0.05 }));
  assert.equal(b.x.stay, id, "the friend stays");
  on(w, 1 - first);
  run(w, 4, {}, () => b.act === "full");
  assert.equal(b.act, "full");
}
function kickHim(w: World): void {
  const b = w.state.boss!;
  run(w, 6, {}, () => b.act === "flop");
  assert.equal(b.act, "flop");
  put(active(w), b.pos[0], b.pos[2] + 4).heading = 0;
  run(w, 5, (t) => ({ action: t % 1.4 < 0.05 }), () => b.act === "boing");
  assert.equal(b.act, "boing");
}

test("the waves: 16 to 30 bad guys, never more than eight at once", () => {
  const waves = pool[0].waves;
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30, `${waves.flat().length}`);
  assert.ok(waves.every((v) => v.length <= 8));
});

test("in the waves one step on a pump lets the fountain spray, and two pumps reach much farther", () => {
  const w = stage(0, 9, { world: "pool" });
  const [p] = w.state.idea!.parts;
  const near = crook(w, "shield", 3, -2.4);
  const far = crook(w, "shield", 0, -10.5);
  run(w, 2);
  assert.equal(near.act === "dizzy", false);
  put(active(w), p.pos[0], p.pos[2]);
  const l = run(w, 3, () => (put(far, 0, -10.5), {}), () => near.act === "dizzy");
  assert.ok(said(l).includes("gush"));
  assert.equal(near.act, "dizzy");
  assert.notEqual(far.act, "dizzy");
  // A friend stays on the first pump, and then the second one.
  run(w, 6, () => (put(far, 0, -10.5), put(active(w), p.pos[0], p.pos[2]), {}), () => w.state.idea!.parts[2].act === "still");
  run(w, 0.3, (t) => ({ swap: t < 0.05 }));
  assert.ok(w.state.idea!.x.stay);
  run(w, 8, () => (put(far, 0, -10.5), put(active(w), w.state.idea!.parts[1].pos[0], w.state.idea!.parts[1].pos[2]), {}), () => far.act === "dizzy");
  assert.equal(far.act, "dizzy");
});

test("the show teaches the whole trick, is harmless, and leaves nothing behind", () => {
  const w = createWorld(setup({ world: "pool", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let most = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
    if (w.state.boss) seen.add(w.state.boss.act);
    most = Math.max(most, w.state.boss?.x.on ?? 0);
  }
  assert.ok(["gulp", "full", "fly", "flop"].every((a) => seen.has(a)), [...seen].join());
  assert.equal(most, 2);
  const x = w.state.boss!.x;
  assert.deepEqual([x.left, x.stay, x.demo, x.teach], [3, 0, 0, 0]);
});

test("three rounds: two pumps and a kick each, then he is lifted and the level is won", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const round of [1, 2, 3]) {
    assert.deepEqual([b.stage, b.x.left], [round, 4 - round]);
    blow(w, round % 2);
    kickHim(w);
    run(w, 4, {}, () => b.act === "still" || b.act === "dizzy");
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

test("one pump is not enough, and a ball only bounces off his belly", () => {
  const w = start(1);
  const b = w.state.boss!;
  on(w, 0);
  const l = run(w, 6, () => (on(w, 0), {}));
  assert.ok(b.x.air > 0.4 && b.x.air < 0.6, `${b.x.air}`);
  assert.ok(!said(l).includes("full"));
  put(active(w), b.pos[0], b.pos[2] + 4).heading = 0;
  const m = run(w, 1.5, (t) => ({ action: t < 0.05 }));
  assert.ok(said(m).includes("boing"));
  assert.equal(b.x.left, 3);
});

test("whoever is on a pump is safe: he only attacks others", () => {
  const w = start(1);
  const b = w.state.boss!;
  const l = run(w, 14, () => (on(w, 0), {}));
  assert.ok(!said(l).includes("aim"));
  assert.ok(!l.all.some(({ e }) => e.type === "squashed" && e.unit === active(w).id));
  assert.equal(b.x.near, 0);
});

test("in the second round a crook pushes the friend off, and a kick stops him", () => {
  for (const guard of [false, true]) {
    const w = start(2);
    const b = w.state.boss!;
    on(w, 0);
    run(w, 0.4);
    run(w, 0.3, (t) => ({ swap: t < 0.05 }));
    assert.ok(b.x.stay);
    put(active(w), 0, 14);
    const l = run(w, 5, {}, () => b.x.thief > 0);
    assert.ok(said(l).includes("whistle"));
    const u = w.byId.get(b.x.thief)!;
    if (guard) {
      u.act = "dizzy";
      u.t = 0;
      u.dur = 60;
    }
    const m = run(w, 9, () => (put(active(w), 0, 14), {}), () => !b.x.stay);
    assert.equal(said(m).includes("shove"), !guard);
    assert.equal(b.x.stay > 0, guard);
  }
});

test("the pumps are far apart in the second round, and in the third they swim and take him along", () => {
  const w = start(3);
  const b = w.state.boss!;
  const [p] = b.parts!;
  const far = Math.hypot(PUMPS[1].at[0][0] - PUMPS[1].at[1][0], PUMPS[1].at[0][1] - PUMPS[1].at[1][1]);
  assert.ok(far > 15);
  on(w, 0);
  const from = [...p.pos];
  run(w, 5);
  assert.ok(Math.hypot(p.pos[0] - from[0], p.pos[2] - from[2]) > 2);
  assert.ok(Math.hypot(p.pos[0] - active(w).pos[0], p.pos[2] - active(w).pos[2]) < 0.3);
});

test("his jet is announced for at least 1.2 seconds, keeps its line at the end, and only hits in the red", () => {
  const w = start(1);
  const b = w.state.boss!;
  put(active(w), 6, 9);
  run(w, 14, () => (b.act === "aim" ? {} : (put(active(w), 6, 9), {})), () => b.act === "aim");
  assert.equal(b.act, "aim");
  assert.ok(b.dur >= 1.2);
  const prey = active(w);
  run(w, b.dur - 0.3);
  const line = w.state.warnings.find((d) => d.id === b.x.m0)!;
  const to = [...(line.shape as { to: number[] }).to];
  const l = Math.hypot(to[0] - b.pos[0], to[2] - b.pos[2]);
  put(prey, b.pos[0] - ((to[2] - b.pos[2]) / l) * 4 + (to[0] - b.pos[0]) * 0.6, b.pos[2] + ((to[0] - b.pos[0]) / l) * 4 + (to[2] - b.pos[2]) * 0.6);
  assert.ok(!covers(line, prey.pos[0], prey.pos[2]));
  const m = run(w, 2, {}, () => b.act === "squirt");
  assert.ok(Math.hypot(b.x.tx - to[0], b.x.tz - to[2]) < 0.1);
  assert.ok(!m.all.some(({ e }) => e.type === "squashed" && e.unit === prey.id));
  assert.equal(w.state.warnings.length, 0);
});

test("water balloons leave a way out and burst at the end of their rings", () => {
  const w = start(2);
  const b = w.state.boss!;
  run(w, 20, () => (b.act === "lob" ? {} : (put(active(w), 2, 8), {})), () => b.act === "lob");
  assert.equal(b.act, "lob");
  assert.ok(b.dur >= 1.8 && w.state.warnings.length >= 2);
  const p = active(w).pos;
  assert.ok([[0, 3.4], [0, -3.4]].some(([x, z]) => w.state.warnings.every((d) => !covers(d, p[0] + x, p[2] + z, 0.3))));
  const l = run(w, 3, {}, () => b.act !== "lob");
  assert.ok(said(l).includes("burst"));
  assert.equal(w.state.warnings.length, 0);
});

test("after a while in vain a friend goes to a pump, and the other one is left for the player", () => {
  const w = start(1);
  const b = w.state.boss!;
  const l = run(w, 90, (t) => ({ move: [Math.sin(t * 0.7), 0.2] }), () => b.x.teach > 0 && b.x.on > 0);
  assert.ok(said(l).includes("teach"), said(l).slice(-8).join());
  assert.equal(b.x.left, 3);
  run(w, 6, () => (on(w, 1 - b.x.at), {}), () => b.act === "full");
  assert.equal(b.act, "full");
});

test("his three water balloons fall on three crooks, also behind their lids", () => {
  const w = stage(0, 13, { world: "pool", team: ["splash", "lamine"], pals: 5 });
  const c = [[0, 9], [-3, 8.4], [-1.5, 6]].map(([x, z]) => crook(w, "shield", x, z));
  run(w, 2, (t) => ({ action: t < 0.05 }));
  assert.ok(c.every((u) => u.act === "dizzy"), c.map((u) => u.act).join());
  assert.equal(w.state.powers?.length ?? 0, 0);
});

test("an average player wins with every team", () => {
  for (const team of [undefined, ["lamine", "sprinkle"], ["splash", "lamine", "sprinkle"], ["octopus", "word"], ["sock", "ghost"]] as const) {
    const w = createWorld(setup({ world: "pool", pals: 42, seed: 3, ...(team && { team: [...team] }) }));
    const hand = PLAYERS.average(3);
    const camera = createCamera();
    while (w.state.time < 600 && w.state.phase !== "lost" && w.state.phase !== "won") step(w, hand(w.state, camera(w.state)));
    assert.equal(w.state.phase, "won", `${team}: wave ${w.state.wave}, stage ${w.state.boss?.stage}`);
    assert.ok(units(w).length > 0);
  }
});
