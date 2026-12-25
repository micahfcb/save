import assert from "node:assert/strict";
import { test } from "node:test";
import { GONG_ID, SHOW, SHOW2 } from "../src/sim/bosses/octopus.ts";
import { kick } from "../src/sim/ball.ts";
import { lesson } from "../src/sim/crooks/shield.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf, hyp, wrap } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { LEVELS, WORLDS } from "../src/worlds/index.ts";
import { PLACES } from "../src/worlds/mosaic.ts";
import { active, has, input, put, run, setup, units, type Log } from "./help/sim.ts";

const boss = (w: World) => w.state.boss!;
const did = (l: Log, what: string) => l.all.some((x) => x.e.type === "boss" && x.e.what === what);
const tap = (t: number) => ({ action: t < 0.1 });
const swap = { swap: true };
const partner = (w: World) => w.byId.get(w.state.partner!)!;
/** The fight has begun. Super Lamine stands right of the goal, his partner Super Sprinkle left of it, and all others are far away. */
function fight(stage = 1, more = {}): World {
  const w = createWorld(setup({ world: "mosaic", pals: 42, from: { wave: 3, bossStage: stage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  for (const u of units(w)) if (u.kind === "pal") put(u, 16, 14);
  put(active(w), 4, 2.5).heading = 0;
  put(partner(w), -4, 2.5).heading = 0;
  return w;
}
const until = (w: World, act: string, seconds = 20, hand = {}) => run(w, seconds, hand, () => boss(w).act === act);
const settle = (w: World) => run(w, 8, {}, () => boss(w).x.sure === 1);

test("the world is known, and its level can be played", () => {
  assert.ok(WORLDS.mosaic);
  assert.deepEqual(LEVELS.filter((l) => l.world === "mosaic"), [{ world: "mosaic", round: 1 }]);
});

test("one switch and one tap from where she waits: the bomb rings the gong, in the step in which it bursts", () => {
  const w = fight();
  settle(w);
  assert.equal(w.state.hint, "swap");
  const far = hyp(partner(w).pos[0] - boss(w).pos[0], partner(w).pos[2] - boss(w).pos[2]);
  assert.ok(far > 8, `${far.toFixed(1)} m`);
  const l = run(w, 0.05, swap);
  assert.ok(did(l, "baffled"));
  assert.equal(active(w).kind, "sprinkle");
  assert.equal(boss(w).x.open, -1);
  run(w, 0.5);
  assert.equal(w.state.hint, "goal");
  assert.equal(w.state.target, GONG_ID);
  assert.deepEqual(w.state.hintAt, boss(w).parts![8].pos);
  let same = false;
  const shot = run(w, 2, tap, () => {
    const burst = w.state.events.find((e) => e.type === "bombBurst");
    const bong = w.state.events.some((e) => e.type === "boss" && e.what === "bong");
    if (burst?.type === "bombBurst") {
      const g = boss(w).parts![8].pos;
      same = bong && hyp(burst.pos[0] - g[0], burst.pos[2] - g[2]) < 3.2;
    }
    return bong;
  });
  assert.ok(did(shot, "bong") && same);
  until(w, "dizzy", 3);
  assert.equal(boss(w).act, "dizzy");
});

test("the other way round the ball does it, and the half stays open for at least 2.5 seconds", () => {
  const w = fight();
  settle(w);
  run(w, 0.05, swap);
  until(w, "guard", 8);
  settle(w);
  run(w, 0.05, swap);
  assert.equal(active(w).kind, "lamine");
  run(w, 3.5);
  assert.equal(boss(w).act, "baffled");
  assert.equal(w.state.target, GONG_ID);
  assert.ok(did(run(w, 2, tap), "bong"));
});

test("a switch before he has settled does not fool him, and without a switch there is no gap", () => {
  const w = fight();
  assert.ok(boss(w).x.sure < 1);
  const l = run(w, 0.05, swap);
  assert.ok(!did(l, "baffled"));
  const v = fight();
  let open = 0;
  const a = active(v);
  for (let i = 0; i < 60 * 30; i++) {
    a.pos[0] = 4 * Math.sin(i / 40);
    a.pos[2] = 3;
    a.mind.safe = 1;
    step(v, input({ action: i % 30 < 5 }));
    if (boss(v).x.open !== 0) open++;
    assert.equal(boss(v).x.hits, 0);
  }
  assert.equal(open, 0);
});

test("a ball at the free-looking half is caught: the gloves are there after 0.3 s, and the ball waits for them", () => {
  const w = fight();
  run(w, 0.4);
  const a = put(active(w), 4, 2);
  // The aim goes to the gloves, so this ball is kicked by hand.
  w.shot.heading = Math.atan2(-6.5, 8.5);
  kick(w, a);
  const l = run(w, 2, {}, () => boss(w).act === "catch");
  assert.ok(did(l, "catch"));
  const b = boss(w);
  assert.ok(b.x.caught < -0.3 && b.x.side > 0, `${b.x.caught.toFixed(2)}, ${b.x.side.toFixed(2)}`);
  const at = [...w.state.ball.pos];
  run(w, 0.25);
  assert.ok(hyp(w.state.ball.pos[0] - at[0], w.state.ball.pos[2] - at[2]) < 0.5, "it stays where it came in");
  run(w, 0.1);
  assert.ok(Math.abs(b.x.side - b.x.caught) < 0.05);
  run(w, 4);
  assert.equal(b.x.ball, 0);
  assert.equal(w.state.ball.state, "ready");
});

test("sprinkles glue the gloves: the half is open for a ball, but her second bomb does not ring", () => {
  const w = fight();
  settle(w);
  run(w, 0.05, swap);
  until(w, "guard", 8);
  const a = active(w);
  assert.equal(a.kind, "sprinkle");
  put(a, -1.6, -2.5).heading = 0;
  put(partner(w), 4, 2.5);
  run(w, 1.7);
  put(a, -1.6, -2.5).heading = 0;
  const l = run(w, 1.5, tap, () => boss(w).x.glue > 0);
  assert.ok(did(l, "glue"));
  run(w, 0.1);
  assert.equal(boss(w).x.open, 1);
  assert.notEqual(w.state.target, GONG_ID);
  assert.ok(boss(w).x.glue > 3);
});

test("stage 3 has lane and ring in turns, never two at once, and the ring is as large as it is drawn", () => {
  const w = fight(3);
  const kinds: string[] = [];
  for (let i = 0; i < 60 * 60 && kinds.length < 4; i++) {
    for (const u of units(w)) u.mind.safe = 1;
    step(w, input());
    const mine = w.state.warnings.filter((d) => d.id === boss(w).x.m0);
    for (const e of w.state.events) if (e.type === "warn" && e.id === boss(w).x.m0) kinds.push(mine[0].shape.kind);
  }
  assert.deepEqual(kinds, ["line", "ring", "line", "ring"]);
  assert.equal(boss(w).act, "puff");
});

test("one, two and three gongs. After waking up all are needed again, but only one after a break", () => {
  for (const s of [1, 2, 3]) assert.equal(boss(fight(s)).x.need, s);
  for (const [idle, left] of [[0, 3], [5, 1]]) {
    const w = fight(3);
    const b = boss(w);
    b.x.hits = 3;
    b.act = "dizzy";
    b.t = 0;
    b.dur = 1;
    w.cheek.idle = idle;
    run(w, 1.2, idle ? {} : { move: [0.2, 0] }, () => b.act !== "dizzy");
    assert.equal(b.x.need - b.x.hits, left);
  }
});

test("behind the goal nobody has a mark or can score, the arrow leads out, and the partner comes round", () => {
  const w = fight();
  settle(w);
  put(partner(w), -2.5, -9);
  step(w, input());
  assert.ok(boss(w).x.sure < 1, "a switch to somebody behind the goal would be wasted");
  run(w, 4);
  const p = partner(w);
  assert.ok(p.pos[2] > boss(w).pos[2] + 1, `${p.pos[0].toFixed(1)}, ${p.pos[2].toFixed(1)}`);
  const v = fight();
  const a = put(active(v), 1, -9.5);
  a.heading = Math.PI;
  step(v, input());
  assert.equal(v.state.hint, "move");
  assert.equal(v.state.target, null);
  const l = run(v, 2, tap);
  assert.equal(boss(v).x.hits, 0);
  assert.ok(!did(l, "bong") && !did(l, "catch"));
});

test("with nobody left to switch to, a gap comes after each attack", () => {
  const w = fight();
  for (const u of units(w)) if (u.mind.team && u.id !== w.state.active) u.act = "turned";
  w.state.partner = null;
  let open = false;
  for (let i = 0; i < 60 * 14 && !open; i++) {
    active(w).mind.safe = 1;
    for (const u of units(w)) if (u.act === "turned") put(u, 18, 14);
    step(w, input());
    open = boss(w).act === "peel" && boss(w).x.open !== 0;
  }
  assert.ok(open);
});

test("the show opens the other half before the pebble rings, and nothing in it hurts or can be hit", () => {
  const w = createWorld(setup({ world: "mosaic", pals: 42, from: { wave: 3, bossStage: 1 } }));
  let rang = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    if (!w.state.events.some((e) => e.type === "boss" && e.what === "demo")) continue;
    rang++;
    assert.ok(Math.abs(boss(w).t - SHOW.bong) < 0.05);
    assert.equal(boss(w).x.open, 1);
    assert.ok(boss(w).x.side < -0.9);
  }
  assert.equal(rang, 1);
  assert.equal(boss(w).x.hits, 0);
});

test("the first lid crook teaches the switch: nobody gets round him, nobody attacks, and it is never a dead end", () => {
  const w = createWorld(setup({ world: "mosaic", pals: 42 }));
  while (w.state.phase !== "wave") step(w, input());
  const lid = units(w).find((u) => u.side === "crook")!;
  assert.equal(units(w).filter((u) => u.side === "crook").length, 1);
  let sign = -1;
  for (let i = 0; i < 60 * 40; i++) {
    // The hero runs round him, and kicks all the time without a switch, but not so often that it is hammering.
    put(active(w), lid.pos[0] + 5 * Math.sin(i / 60), lid.pos[2] + 5 * Math.cos(i / 60)).heading = i / 60 + Math.PI;
    step(w, input({ action: i % 240 < 5 }));
    if (sign < 0 && w.state.hint === "swap") sign = i / 60;
    assert.equal(lid.act, "idle");
    assert.equal(w.state.warnings.length, 0);
  }
  assert.ok(sign >= 0 && sign < 4, `the sign came after ${sign.toFixed(1)} s`);
  run(w, 25);
  assert.ok(!lesson(w));
  assert.ok(units(w).some((u) => u.kind === "grabber"), "then the level goes on as always");
});

test("in the lesson no pal is near the lid crook or on a line to him until he is dizzy, also after a switch", () => {
  let looked = 0;
  for (const seed of [1, 2, 3, 4]) {
    const w = createWorld(setup({ world: "mosaic", pals: 42, seed }));
    while (w.state.phase !== "wave") step(w, input());
    const lid = () => units(w).find((u) => u.kind === "shield" && u.side === "crook")!;
    run(w, 2.5);
    // He walks round the crook, and changes the hero every four seconds.
    const l = run(w, 24, (t) => ({ swap: t % 4 < 0.05, move: [Math.cos(t / 2), Math.sin(t / 2)] }), () => {
      const c = lid().pos;
      for (const u of units(w)) {
        if (u.role === undefined || u.id === w.state.active || u.id === w.state.partner) continue;
        const d = hyp(u.pos[0] - c[0], u.pos[2] - c[2]);
        assert.ok(d >= 5, `seed ${seed}: ${u.role} ${u.id} is ${d.toFixed(1)} m from him`);
        looked++;
      }
      return false;
    });
    assert.ok(l.swap >= 4);
    run(w, 2);
    for (const h of [active(w), partner(w)]) {
      const dx = lid().pos[0] - h.pos[0];
      const dz = lid().pos[2] - h.pos[2];
      const far = hyp(dx, dz);
      for (const u of units(w)) {
        if (u.role === undefined || u.id === w.state.active || u.id === w.state.partner) continue;
        const x = u.pos[0] - h.pos[0];
        const z = u.pos[2] - h.pos[2];
        const along = (x * dx + z * dz) / far;
        assert.ok(along < 0 || along > far || Math.abs(x * dz - z * dx) / far > 1, `seed ${seed}: ${u.id} stands on the line`);
      }
    }
  }
  assert.ok(looked > 1000);
});

test("slow players and beginners make a useful switch before the boss", () => {
  for (const who of ["slow", "beginner"]) {
    let good = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const w = createWorld(setup({ world: "mosaic", seed, pals: 42 }));
      const hand = PLAYERS[who](seed);
      const camera = createCamera();
      let at = -99;
      let used = false;
      while (w.state.time < 200 && w.state.wave === 1 && w.state.phase !== "release") {
        const before = units(w).find((u) => u.kind === "shield")?.act;
        step(w, hand(w.state, camera(w.state)));
        if (w.state.events.some((e) => e.type === "swap")) at = w.state.time;
        const now = units(w).find((u) => u.kind === "shield")?.act;
        if (before === "idle" && (now === "dizzy" || now === "stuck") && w.state.time - at < 12) used = true;
      }
      if (used) good++;
    }
    assert.ok(good >= 18, `${who}: ${good} of 20`);
  }
});

test("before each place of the goal the ground is free", () => {
  for (const p of PLACES) {
    for (const s of WORLDS.mosaic!.solids) {
      const x = s.pos[0] - p.x;
      const z = s.pos[2] - p.z;
      const out = x * Math.sin(p.heading) - z * Math.cos(p.heading);
      const side = Math.abs(x * Math.cos(p.heading) + z * Math.sin(p.heading));
      assert.ok(out < -1 || out > 10 || side > 6, s.id);
    }
  }
});

test("in round 2 sprinkles stick the gloves from far away, and then the sign asks for the ball", () => {
  const w = fight(1, { round: 2 });
  settle(w);
  run(w, 0.05, swap);
  assert.equal(active(w).kind, "sprinkle");
  // She waits too long: the gap shuts again.
  const l = run(w, 6, {}, () => boss(w).act === "guard");
  assert.ok(l.all.find((x) => x.e.type === "boss" && x.e.what === "found")!.t > 3.5);
  const from = hyp(active(w).pos[0] - boss(w).pos[0], active(w).pos[2] - boss(w).pos[2]);
  assert.ok(from > 8);
  const late = run(w, 3, tap, () => boss(w).x.glue > 0);
  assert.ok(did(late, "glue"));
  run(w, 0.1);
  assert.equal(w.state.hint, "swap");
  assert.notEqual(boss(w).x.open, 0);
  run(w, 0.05, swap);
  assert.equal(active(w).kind, "lamine");
  run(w, 0.3);
  assert.equal(w.state.hint, "goal");
  assert.ok(did(run(w, 3, (t, v) => ({ action: v.state.target === GONG_ID && t % 0.4 < 0.1, move: [0, 0.6] })), "bong"));
});

test("round 2 shows in the entrance how sprinkles hold the gloves", () => {
  const w = createWorld(setup({ world: "mosaic", round: 2, pals: 42, from: { wave: 3, bossStage: 1 } }));
  const seen: string[] = [];
  while (w.state.phase !== "boss") {
    step(w, input());
    for (const e of w.state.events) if (e.type === "boss" && ["glue", "demo"].includes(e.what)) {
      seen.push(e.what);
      assert.ok(boss(w).x.glue > 0 && boss(w).x.side > 0.9);
      assert.ok(Math.abs(boss(w).t - (e.what === "glue" ? SHOW2.glue : SHOW.bong)) < 0.05);
      if (e.what === "demo") assert.equal(boss(w).x.open, -1);
    }
  }
  assert.deepEqual(seen, ["glue", "demo"]);
  assert.equal(boss(w).x.glue, 0);
});

test("a minute without a gong: he yawns, and the half without gloves is open for whoever is played", () => {
  for (const kind of ["lamine", "sprinkle"]) {
    const w = fight();
    if (kind === "sprinkle") run(w, 0.05, swap);
    const a = active(w);
    assert.equal(a.kind, kind);
    let t = 0;
    while (boss(w).act !== "yawn" && t < 80) {
      a.mind.safe = 1;
      step(w, input());
      t += 1 / 60;
    }
    assert.ok(t > 55 && t < 72, `${kind}: ${t.toFixed(0)} s`);
    step(w, input());
    assert.notEqual(boss(w).x.open, 0);
    assert.equal(w.state.hint, "goal");
    assert.ok(boss(w).x.sure < 1);
    assert.equal(w.state.warnings.length, 0);
    const l = run(w, 5.5, (s) => ({ action: s > 1 && s % 0.4 < 0.1, move: w.state.target === GONG_ID ? [0, 0] : [Math.sin(headingOf(w.state.hintAt![0] - a.pos[0], w.state.hintAt![2] - a.pos[2])), Math.cos(headingOf(w.state.hintAt![0] - a.pos[0], w.state.hintAt![2] - a.pos[2]))] }), () => boss(w).act !== "yawn");
    assert.ok(did(l, "bong"), kind);
  }
});

test("whoever switches while the partner is still on his way faces the lid crook, and the sign waits for the partner", () => {
  for (const at of [0.8, 1.2, 1.4, 1.6, 1.8, 2.2]) {
    const w = createWorld(setup({ world: "mosaic", pals: 42 }));
    while (w.state.phase !== "wave") step(w, input());
    const lid = units(w).find((u) => u.kind === "shield")!;
    run(w, at, {}, () => {
      if (w.state.hint === "swap") assert.ok(hyp(partner(w).pos[0] - lid.pos[0], partner(w).pos[2] - lid.pos[2]) < 5.2);
      return false;
    });
    run(w, 0.05, swap);
    const a = active(w);
    const off = Math.abs(wrap(headingOf(lid.pos[0] - a.pos[0], lid.pos[2] - a.pos[2]) - a.heading));
    assert.ok(off < 0.1, `after ${at} s he looks ${off.toFixed(2)} away`);
    // A sign at the crook is there at once, or after a moment when nobody is behind him yet.
    const signs = ["kick", "move", "swap"];
    run(w, at < 1.3 ? 3 : 0.02, {}, () => signs.includes(w.state.hint!));
    assert.ok(signs.includes(w.state.hint!), `after ${at} s: ${w.state.hint}`);
    assert.deepEqual(w.state.hintAt, lid.pos);
  }
});
