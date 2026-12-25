import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, WorldId } from "../src/contract.ts";
import { goalsFrom, placeToThrow, type AimWorld } from "../src/sim/aim.ts";
import { takes } from "../src/sim/reach.ts";
import { createGround, isFree, pose } from "../src/sim/ground.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { hyp } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { WORLDS } from "../src/worlds/index.ts";
import type { World } from "../src/sim/world.ts";
import { active, input, put, roundsOf, run, setup, units } from "./help/sim.ts";

const READY: WorldId[] = ["painting", "comic", "popup", "tin", "felt", "mosaic", "chalk", "origami", "crayon"];
const PALS: Partial<Record<WorldId, number>> = { painting: 3, comic: 18, popup: 33, tin: 42, felt: 42, mosaic: 42, chalk: 42, origami: 42, crayon: 42 };

for (const world of READY) test(`${world}: whoever only stands there, or only hammers the button, loses in the end`, () => {
  for (const who of ["none", "masher"]) {
    for (let seed = 1; seed <= 6; seed++) {
      const w = createWorld(setup({ world, seed, pals: PALS[world] }));
      const hand = PLAYERS[who](seed);
      const camera = createCamera();
      while (w.state.time < 600 && w.state.phase !== "lost" && w.state.phase !== "won") step(w, hand(w.state, camera(w.state)));
      assert.equal(w.state.phase, "lost", `${who}, seed ${seed}: ${w.state.phase} in wave ${w.state.wave}`);
    }
  }
});

test("a crook in the jail ends the cheeky time at once", () => {
  const w = createWorld(setup());
  run(w, 3);
  w.cheeky = 0.8;
  w.cheek.quiet = 200;
  const c = units(w).find((u) => u.kind === "sneak")!;
  c.act = "dizzy";
  c.dur = 60;
  c.t = 0;
  put(active(w), 0, -9);
  put(c, 0, -10);
  run(w, 0.05);
  run(w, 0.4, (t) => ({ grab: t < 0.1 }));
  run(w, 5, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 3, {}, () => c.act === "jailed");
  assert.equal(c.act, "jailed");
  step(w, input());
  assert.equal(w.cheeky, 0);
});

for (const world of READY) test(`${world}: a grabber never waits for long before a hero who stands still`, () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = createWorld(setup({ world, seed, pals: PALS[world] }));
    let quiet = 0;
    while (w.state.time < 300 && w.state.phase !== "lost") {
      step(w, input());
      const hunts = units(w).some((u) => u.kind === "grabber" && u.act === "hunt");
      quiet = hunts && !w.state.warnings.length ? quiet + 1 / 60 : 0;
      assert.ok(quiet < 20, `seed ${seed}: nothing for 20 s at ${w.state.time.toFixed(0)} s`);
    }
  }
});

const aimIn = (world: WorldId, on: boolean): AimWorld => {
  const spec = WORLDS[world]!;
  const ground = createGround(spec);
  spec.props.forEach((p, i) => p.solid && pose(ground.blocks.find((b) => b.prop === i)!, on ? p.solid.on : p.solid.off));
  return { ground, throwHelp: 0.24, partner: null, hits: () => Infinity };
};
for (const world of READY) test(`${world}: a throw reaches the jail from two thirds of the ground, and from the rest a place is near`, () => {
  for (const on of [false, true]) {
    const a = aimIn(world, on);
    let all = 0;
    let none = 0;
    for (let x = -21; x <= 21; x++) {
      for (let z = -21; z <= 21; z++) {
        if (hyp(x, z) > 21 || !isFree(a.ground, x, z, 0.6)) continue;
        all++;
        if (goalsFrom(a, x, z).n > 0) {
          assert.equal(placeToThrow(a, x, z), null);
          continue;
        }
        none++;
        const p = placeToThrow(a, x, z);
        assert.ok(p, `nothing near ${x}, ${z}`);
        assert.ok(goalsFrom(a, p[0], p[2]).n > 0);
      }
    }
    assert.ok(none / all < 0.34, `${((none / all) * 100).toFixed(0)}%`);
  }
});

test("the arrow leads somebody who carries a crook where no throw goes, and is gone when he is there", () => {
  const w = createWorld(setup({ world: "comic" }));
  run(w, 2);
  const c = units(w).find((u) => u.side === "crook")!;
  for (const u of units(w)) if (u !== c && u !== active(w)) put(u, 0, 19);
  c.act = "carried";
  active(w).carries = c.id;
  active(w).act = "carry";
  put(active(w), 14, -12);
  put(units(w).find((u) => u.id === w.state.partner)!, -19, 6);
  w.state.partner = null;
  run(w, 1);
  assert.equal(w.state.hint, "move");
  const p = w.state.hintAt!;
  assert.ok(hyp(p[0] - 14, p[2] + 12) < 10.6);
  put(active(w), p[0], p[2]);
  run(w, 0.6);
  assert.notEqual(w.state.hint, "move");
});

test("the friends leave the line to the open nose of the word", () => {
  let open = 0;
  let blocked = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const w = createWorld(setup({ world: "comic", seed, pals: 18, from: { wave: 3, bossStage: 1 } }));
    const play = PLAYERS.beginner(seed);
    const camera = createCamera();
    while (w.state.time < 200 && w.state.phase !== "won" && w.state.phase !== "lost") {
      step(w, play(w.state, camera(w.state)));
      const b = w.state.boss;
      if (!b || !(b.x.nose > 0)) continue;
      const a = active(w);
      const dx = b.pos[0] - a.pos[0];
      const dz = b.pos[2] - a.pos[2];
      const l = hyp(dx, dz);
      if (l < 3 || l > 14) continue;
      open++;
      const inWay = units(w).some((u) => {
        const x = u.pos[0] - a.pos[0];
        const z = u.pos[2] - a.pos[2];
        const along = (x * dx + z * dz) / l;
        return u.side === "hero" && u !== a && u.act !== "turned" && along > 0.8 && along < l - 0.8 && Math.abs(x * -dz + z * dx) / l < 1;
      });
      if (inWay) blocked++;
    }
  }
  assert.ok(open > 600, `${open}`);
  assert.ok(blocked / open < 0.25, `${((blocked / open) * 100).toFixed(0)}% of the time`);
});

for (const world of READY) test(`${world}: no danger stays on the ground after its attack is over`, () => {
  for (const round of roundsOf(world)) {
    for (let seed = 1; seed <= 8; seed++) {
      const w = createWorld(setup({ world, round, seed, pals: 42, from: { wave: 3, bossStage: 1 } }));
      // Not a moment is lost: he is hit in his intro already, when a kick reaches him there.
      const play = PLAYERS[seed % 2 ? "average" : "planner"](seed);
      const camera = createCamera();
      const over = new Map<number, number>();
      while (w.state.time < 120 && w.state.phase !== "won" && w.state.phase !== "lost") {
        step(w, play(w.state, camera(w.state)));
        if (w.state.phase === "bossIntro") assert.equal(w.state.warnings.length, 0, "the intro is safe");
        for (const d of w.state.warnings) if (d.t >= d.dur) over.set(d.id, (over.get(d.id) ?? 0) + 1 / 60);
        for (const [id, t] of over) assert.ok(t < 3, `round ${round}, seed ${seed}: warning ${id} is ${t.toFixed(1)} s over its end`);
      }
    }
  }
});

test("the ghost who was hit in his intro waits for the fight, and leaves no line behind", () => {
  for (const round of [1, 2, 3] as const) {
    const w = createWorld(setup({ round, pals: 42, from: { wave: 3, bossStage: 1 } }));
    run(w, 9, {}, () => w.state.boss?.act === "show");
    const b = w.state.boss!;
    assert.equal(w.state.phase, "bossIntro");
    // As after a hit: he drifts already, and his rest is over.
    b.act = "drift";
    b.t = 9;
    b.dur = 0;
    run(w, 9, {}, () => {
      if (w.state.phase === "bossIntro") assert.equal(w.state.warnings.length, 0, `round ${round}: an attack in the intro`);
      return w.state.phase === "boss";
    });
    const log = run(w, 12);
    assert.ok(log.warn > 0, "then he attacks");
    assert.ok(!w.state.warnings.some((d) => d.t >= d.dur && d.id !== b.x.mark), "a line without an attack");
  }
});

for (const world of READY) test(`${world}: a slow child who takes breaks is left in peace and wins round 1`, () => {
  let won = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const r = play(setup({ world, seed, pals: PALS[world] }), "slow", 1500);
    if (r.end === "won") won++;
  }
  assert.ok(won >= 19, `${won} of 20`);
});

test("only hammering or being away makes the crooks cheeky, and it fades when the player tries again", () => {
  const w = createWorld(setup({ world: "comic", pals: 18 }));
  const camera = createCamera();
  const slow = PLAYERS.slow(3);
  for (let i = 0; i < 60 * 200 && w.state.phase !== "lost"; i++) {
    step(w, slow(w.state, camera(w.state)));
    assert.ok(w.cheeky < 0.1, `${w.cheeky.toFixed(2)} at ${w.state.time.toFixed(0)} s`);
  }
  const m = createWorld(setup({ world: "comic", pals: 18 }));
  const mash = PLAYERS.masher(1);
  while (m.cheeky < 0.6 && m.state.phase !== "lost") step(m, mash(m.state, 0));
  assert.ok(m.state.time > 90, `it comes slowly: ${m.state.time.toFixed(0)} s`);
  assert.ok((m.state.cheeky ?? 0) > 0.5, "the picture can show it");
  run(m, 25, (t) => ({ move: [Math.sin(t), Math.cos(t)] }));
  assert.ok(m.cheeky < 0.1, `${m.cheeky}`);
});

for (const world of ["painting", "popup"] as const) test(`${world}: a dizzy boss is in reach from 6 m, but a closer dizzy crook comes first, and a hint calls after 2 s`, () => {
  const w = createWorld(setup({ world, pals: PALS[world], from: { wave: 3, bossStage: 1 } }));
  run(w, 8);
  const b = w.state.boss!;
  const h = active(w);
  const lie = () => {
    b.act = "dizzy";
    b.t = 0;
    b.pos = [0, 0, 0];
    h.pos = [0, 0, 5.8];
  };
  lie();
  assert.equal(takes(w, h).id, -1);
  h.pos = [0, 0, 6.2];
  assert.equal(takes(w, h).id, null);
  h.pos = [0, 0, 5.8];
  const c = units(w).find((u) => u.kind === "pal" && u.side === "hero")!;
  c.side = "crook";
  c.pos = [0.5, 0, 2.5];
  c.act = "idle";
  assert.equal(takes(w, h).id, -1, "an awake one is no matter for this button");
  c.act = "dizzy";
  assert.equal(takes(w, h).id, c.id);
  c.act = "idle";
  c.side = "hero";
  c.pos = [9, 0, 9];
  for (const k in w.hints) w.hints[k].done = 9;
  let first = -1;
  for (let i = 0; i < 180 && first < 0; i++) {
    lie();
    step(w, input());
    if (w.state.hint === "grab") first = i / 60;
  }
  assert.ok(first > 1.8 && first < 2.3, `${first}`);
  assert.deepEqual(w.state.hintAt, b.pos);
});

test("the ghost keeps his whole entrance after a loss: a slow player gets the first chance to hit him there", () => {
  const w = createWorld(setup({ pals: 42, losses: 1, from: { wave: 3, bossStage: 3 } }));
  run(w, 9, {}, () => w.state.boss?.act === "startled");
  assert.equal(w.state.boss!.act, "startled");
  assert.equal(w.state.phase, "bossIntro");
  assert.ok(!w.state.brief && w.lamps.some((x) => x > 0));
});

for (const world of READY.filter((x) => x !== "painting")) test(`${world}: after a loss to the boss his entrance is short, and still safe`, () => {
  for (const round of roundsOf(world)) for (const bossStage of [1, 2, 3]) {
    const start = (losses: number) => {
      const w = createWorld(setup({ world, round, pals: 42, losses, from: { wave: 3, bossStage } }));
      const what: string[] = [];
      while (w.state.phase !== "boss") {
        step(w, input());
        assert.equal(w.state.warnings.length, 0);
        for (const e of w.state.events) if (e.type === "boss") what.push(e.what);
      }
      const time = w.state.time;
      step(w, input());
      return { w, what, time };
    };
    const first = start(0);
    const again = start(1);
    assert.ok(first.time > 5 && !first.w.state.brief, "the first meeting shows the trick");
    assert.ok(again.time <= 3, `${again.time.toFixed(2)} s`);
    assert.deepEqual(again.what, ["rise"]);
    // He is as large, stands as firm and holds the same things as after the whole show.
    const [a, b] = [first.w.state.boss!, again.w.state.boss!];
    assert.ok(Math.abs(a.size - b.size) < 1e-6, `size ${a.size}, ${b.size}`);
    assert.equal(b.act, a.act);
    // What is not there now has no place.
    const parts = (x: Boss) => x.parts?.map((p) => [p.act, p.act === "none" ? 0 : Math.round(p.pos[1] * 100)]);
    assert.deepEqual(parts(b), parts(a));
    assert.deepEqual(again.w.state.props.map((p) => [p.on, p.lava ?? 0]), first.w.state.props.map((p) => [p.on, p.lava ?? 0]));
    // And he gives the same time before his first danger.
    const wait = (w: World) => {
      const from = w.state.time;
      while (!w.state.warnings.length && w.state.time < from + 20) step(w, input());
      return w.state.time - from;
    };
    const [x, y] = [wait(first.w), wait(again.w)];
    assert.ok(y > 0.5 && y > x - 1.5, `round ${round}, stage ${bossStage}: first danger after ${y.toFixed(1)} s, before ${x.toFixed(1)} s`);
  }
});
