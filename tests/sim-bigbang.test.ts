import assert from "node:assert/strict";
import { test } from "node:test";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { bang } from "../src/sim/levels/bang.ts";
import { CARD, LAMPS, SIZE, STARS, TAB } from "../src/sim/bosses/bigbang-places.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, input, put, run, setup, stage, units, type Log } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "bang", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const said = (l: Log) => l.all.flatMap(({ e }) => (e.type === "boss" ? [e.what] : []));
/** No attack and no walk while a test works on something else. */
const calm = (w: World) => {
  const b = w.state.boss!;
  if (b.act === "roam") b.dur = 99;
  if (b.act === "roam" && !(b.x.piece === 2 && b.x.next <= 0)) [b.x.gx, b.x.gz] = [b.pos[0], b.pos[2]];
};
/** Kicks at a place from the south, once. */
function kickAt(w: World, to: readonly number[], far = 4): Log {
  put(active(w), to[0], to[2] + far).heading = 0;
  return run(w, 1.6, (t) => (calm(w), { action: t > 0.05 && t < 0.1 }));
}
/** Runs to and fro on a scribble until its star shines. */
function wipe(w: World, i: number): void {
  const b = w.state.boss!;
  const [x, , z] = STARS[i];
  put(active(w), x, z);
  run(w, 8, () => (calm(w), { move: [active(w).pos[0] > x + 1 ? -1 : active(w).pos[0] < x - 1 ? 1 : active(w).vel[0] < 0 ? -1 : 1, 0] }), () => b.parts![3 + i].act === "lit");
  assert.equal(b.parts![3 + i].act, "lit");
}
function solve(w: World): void {
  const b = w.state.boss!;
  if (b.stage === 1) for (const p of LAMPS) kickAt(w, p);
  if (b.stage === 2) {
    b.x.next = 0;
    run(w, 14, { move: [0.2, 0] }, () => b.act === "pose");
    assert.equal(b.act, "pose");
    put(active(w), TAB[0], TAB[2] + 0.8);
    run(w, 0.4, (t) => ({ grab: t < 0.1 }));
  }
  if (b.stage === 3) for (const i of [0, 1, 2]) wipe(w, i);
  run(w, 4, {}, () => b.act === "stun");
  assert.equal(b.act, "stun");
}
/** The first attack of a round is over and the next piece lies there. */
const landed = (w: World) => {
  const b = w.state.boss!;
  run(w, 25, (t) => ({ move: [Math.sin(t * 2), Math.cos(t * 2)] }), () => b.x.piece === b.stage && (b.stage === 2 ? b.parts![2].act === "rest" : b.parts![5].act === "dark"));
  assert.equal(b.x.piece, b.stage);
};

test("the waves: 16 to 30 bad guys, never more than eight at once", () => {
  const waves = bang[0].waves;
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30, `${waves.flat().length}`);
  assert.ok(waves.every((v) => v.length <= 8));
});

test("the show: a dot bursts, the partner lights the second lantern, nobody is hurt, and then both are dark", () => {
  const w = createWorld(setup({ world: "bang", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let kicks = 0;
  let least = 9;
  while (w.state.phase !== "boss") {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
    kicks += w.state.events.filter((e) => e.type === "kick").length;
    if (w.state.boss) {
      seen.add(w.state.boss.act);
      least = Math.min(least, w.state.boss.size);
    }
  }
  const b = w.state.boss!;
  assert.ok(["enter", "burst", "caught", "stun"].every((a) => seen.has(a)), [...seen].join());
  assert.equal(kicks, 1);
  assert.ok(least <= SIZE.dot && b.size === SIZE.stage[0]);
  assert.deepEqual([b.parts![0].act, b.parts![1].act, b.stage], ["dark", "dark", 1]);
});

test("three old tricks, one kick each: he bursts and is larger every time, then four kicks let the air out", () => {
  const w = start(1);
  const b = w.state.boss!;
  const sizes = [b.size];
  for (const n of [1, 2, 3]) {
    if (n > 1) landed(w);
    solve(w);
    const l = kickAt(w, b.pos, 3 + b.size);
    assert.ok(said(l).includes("hurt"), `round ${n}: ${said(l).join()}`);
    run(w, 4, {}, () => (n < 3 ? b.act === "roam" : b.act === "huge"));
    sizes.push(b.size);
  }
  assert.ok(sizes.every((s, i) => !i || s > sizes[i - 1]), sizes.join());
  assert.equal(b.x.air, 4);
  for (let left = 3; left >= 0; left--) {
    run(w, 2, {}, () => b.act === "huge");
    kickAt(w, b.pos, 3 + b.size);
    assert.equal(b.x.air, left);
  }
  run(w, 2, {}, () => b.act === "dizzy");
  assert.deepEqual([b.act, b.size], ["dizzy", SIZE.dot]);
  put(active(w), b.pos[0], b.pos[2] + 1);
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  assert.equal(active(w).carries, -1);
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 8, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("a kick at him without the trick does not hurt him", () => {
  for (const n of [1, 2, 3] as const) {
    const w = start(n);
    const b = w.state.boss!;
    run(w, 3, () => (calm(w), {}), () => b.act === "roam");
    const l = kickAt(w, b.pos, 4);
    assert.ok(!said(l).includes("hurt") && !said(l).includes("caught"), `${n}: ${said(l).join()}`);
    assert.equal(b.stage, n);
  }
});

test("the thumb chooses the lantern: a kick toward the farther one lights that one", () => {
  for (const i of [0, 1]) {
    const w = start(1);
    const b = w.state.boss!;
    b.pos[2] = -6;
    put(active(w), LAMPS[1 - i][0] * 0.15, 2).heading = 0;
    const a = active(w).pos;
    const d = [LAMPS[i][0] - a[0], LAMPS[i][2] - a[2]];
    const far = Math.hypot(d[0], d[1]);
    run(w, 1.6, (t) => (calm(w), { move: t < 0.12 ? [d[0] / far, -d[1] / far] : [0, 0], action: t > 0.08 && t < 0.14 }));
    assert.deepEqual([b.parts![i].act, b.parts![1 - i].act], ["lit", "dark"], `${i}`);
  }
});

test("the tab only works while he stands on the card, and a sign asks for it only then", () => {
  const w = start(2);
  const b = w.state.boss!;
  put(active(w), TAB[0], TAB[2] + 0.8);
  run(w, 1.2, (t) => (calm(w), { grab: t > 0.9 && t < 1 }));
  assert.notEqual(b.act, "caught");
  assert.notEqual(w.state.hint, "card");
  b.x.next = 0;
  b.dur = 1;
  run(w, 14, { move: [0.2, 0] }, () => b.act === "pose");
  run(w, 0.3);
  assert.equal(w.state.hint, "card");
  assert.ok(Math.hypot(b.pos[0] - CARD.x, b.pos[2] - CARD.z) < 1);
});

test("whoever stands still on a scribble wipes nothing", () => {
  const w = start(3);
  put(active(w), STARS[0][0], STARS[0][2]);
  run(w, 2, () => (calm(w), {}));
  assert.ok(w.state.boss!.x.rub0 < 0.1, `${w.state.boss!.x.rub0}`);
});

test("whoever only hammers the button never hits him", () => {
  const w = start(1);
  const b = w.state.boss!;
  let hits = 0;
  run(w, 60, (t) => ({ action: Math.round(t * 60) % 12 < 2 }), () => {
    hits += w.state.events.filter((e) => e.type === "boss" && e.what === "hurt").length;
    return w.state.phase !== "boss";
  });
  assert.ok(hits === 0 && b.stage === 1, `${hits}`);
});

test("his voice and his jump are announced for long, and beside the red nobody is hit", () => {
  for (const [n, act, after] of [[1, "crouch", "thud"], [2, "breathe", "shout"]] as const) {
    for (const inside of [true, false]) {
      const w = start(n);
      const b = w.state.boss!;
      const prey = active(w);
      run(w, 25, (t) => ({ move: [Math.sin(t * 3) * 0.4, 0] }), () => b.act === act);
      assert.equal(b.act, act);
      assert.ok(b.dur >= 1.7);
      b.x.prey = prey.id;
      run(w, b.dur - 0.15);
      const sign = w.state.warnings.find((d) => d.id === b.x.m0)!;
      const at: [number, number] = [prey.pos[0], prey.pos[2]];
      // One step to the side, away from the middle line of the strip or out of the ring.
      const h = b.heading + (n === 2 ? Math.PI / 2 : 0);
      if (!inside) for (let i = 0; covers(sign, at[0], at[1]) && i < 60; i++) at[0] += Math.sin(h) * 0.1, at[1] -= Math.cos(h) * 0.1;
      assert.equal(covers(sign, at[0], at[1]), inside);
      assert.ok(Math.hypot(at[0] - prey.pos[0], at[1] - prey.pos[2]) < 3.4);
      const l = run(w, 2.4, () => (put(prey, at[0], at[1]), {}), () => b.act === after && b.t > 0.7);
      assert.equal(l.all.some(({ e }) => e.type === "squashed" && e.unit === prey.id), inside, `${act} ${inside}`);
    }
  }
});

test("huge as he is he hurts nobody, and who waits only gives him one breath back", () => {
  const w = start(3);
  const b = w.state.boss!;
  solve(w);
  kickAt(w, b.pos, 5);
  run(w, 5, {}, () => b.act === "huge");
  kickAt(w, b.pos, 6);
  assert.equal(b.x.air, 3);
  const l = run(w, 40, {}, () => b.act === "swell");
  assert.equal(b.act, "swell");
  assert.ok(!l.all.some(({ e }) => e.type === "squashed"));
  assert.equal(b.x.air, 4);
});

test("after a while in vain the partner shows it, and the kick at him is left for the player", () => {
  for (const n of [1, 2, 3] as const) {
    const w = start(n);
    let taught = false;
    run(w, 120, (t) => ({ move: [Math.sin(t * 0.7) * 0.5, 0.2] }), () => (taught ||= w.state.events.some((e) => e.type === "boss" && e.what === "teach")) || w.state.phase !== "boss");
    assert.ok(taught, `${n}`);
    assert.equal(w.state.boss!.stage, n);
  }
});

test("the little bang of the hero throws the crooks around him over, and he is as small as before", () => {
  const w = stage(0, 6, { world: "bang", team: ["bigbang", "lamine"], pals: 5 });
  const c = [[1.8, 6], [-1.8, 6], [0, 3.8]].map(([x, z]) => crook(w, "sneak", x, z));
  run(w, 2, (t) => ({ action: t < 0.05 }));
  assert.ok(c.every((u) => u.act !== "idle" && u.side === "crook"), c.map((u) => u.act).join());
  assert.equal(w.state.powers?.length ?? 0, 0);
});

test("an average player wins with every team", () => {
  for (const team of [undefined, ["lamine", "sprinkle"], ["bigbang", "lamine", "sprinkle"], ["octopus", "word"], ["sock", "ghost"]] as const) {
    const w = createWorld(setup({ world: "bang", pals: 42, seed: 3, ...(team && { team: [...team] }) }));
    const hand = PLAYERS.average(3);
    const camera = createCamera();
    while (w.state.time < 600 && w.state.phase !== "lost" && w.state.phase !== "won") step(w, hand(w.state, camera(w.state)));
    assert.equal(w.state.phase, "won", `${team}: wave ${w.state.wave}, stage ${w.state.boss?.stage}`);
    assert.ok(units(w).length > 0);
  }
});
