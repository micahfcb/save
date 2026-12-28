import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_CROOKS, MAX_HEROES, type Input, type WorldId, type LevelSetup, type Warning } from "../src/contract.ts";
import { covers, out, wayOut } from "../src/sim/danger.ts";
import { cast } from "../src/sim/ground.ts";
import { createGame, createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { READY } from "./help/ready.ts";
import { active, input, roundOf, setup, units } from "./help/sim.ts";


/** Somebody who does nothing but step out of dangers, and only `react` seconds after one has reached him. */
function dodger(w: World, react: number) {
  let since = 0;
  return (): Partial<Input> => {
    const a = active(w);
    if (!wayOut(w.state.warnings, a.pos[0], a.pos[2])) {
      since = 0;
      return {};
    }
    since += 1 / 60;
    if (since < react) return {};
    // Out by the free side.
    const free = (s: number) => cast(w.ground, a.pos[0], a.pos[2], out.x * s, out.z * s, 1.6, 0.55, "walk");
    const s = free(1) >= 1.2 || free(1) >= free(-1) ? 1 : -1;
    return { move: [out.x * s, -out.z * s] };
  };
}

for (const world of READY) test(`${world}: every danger leaves a way out for somebody who reacts after 0.7 seconds`, () => {
  const seen = { dangers: 0, hits: 0 };
  const from: LevelSetup["from"][] = [{ wave: 2 }, { wave: 3 }, { wave: 3, bossStage: 1 }, { wave: 3, bossStage: 2 }, { wave: 3, bossStage: 3 }];
  for (const f of from) {
    // These puzzles have no boss attacks. Collect more real wave dodges.
    const samples = world === "origami" || (["chessgarden", "dressup", "fishpond", "honeyhive", "pizzakitchen", "icerink", "volcano", "marionettes", "shakebar", "cluetown", "bookshelf", "magnetlab", "sleepyfarm", "potteryshed", "junglevine", "ricepaddy", "stardojo", "ducktub", "beanstalk", "quiltland", "bowlingalley", "treehouse", "wildforest", "cloudworks", "lollylane", "minigolf", "robotworks", "choirhill", "chocoriver", "carousel", "toolbox", "circus", "postoffice", "slimelab", "dominotown", "sandbeach", "nightzoo", "masterpiece"].includes(world) && f?.bossStage === undefined) ? 28 : 18;
    for (let seed = 1; seed <= samples; seed++) {
      const w = createWorld(setup({ world, seed, from: f }));
      const hand = dodger(w, 0.7);
      const met = new Set<number>();
      // Alone: his friends would block the way or free him.
      for (let i = 0; i < 60 * 45; i++) {
        const a = active(w);
        for (const d of w.state.warnings) if (covers(d, a.pos[0], a.pos[2])) met.add(d.id);
        step(w, input(hand()));
        for (const e of w.state.events) if (e.type === "squashed" && e.unit === a.id) seen.hits++;
        if (w.state.phase === "lost") break;
      }
      seen.dangers += met.size;
    }
  }
  assert.ok(seen.dangers > 300, `${seen.dangers} dangers`);
  assert.ok(seen.hits / seen.dangers < 0.05, `${seen.hits} hits in ${seen.dangers} dangers`);
});

for (const world of READY) test(`${world}: nobody is hit without a warning that covers him, and every warning is announced`, () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = createWorld(setup({ world, seed, round: roundOf(world, (seed % 3) + 1), from: seed % 4 ? undefined : { wave: 3, bossStage: 2 } }));
    const play = PLAYERS.beginner(seed);
    const camera = createCamera();
    const said = new Set<number>();
    for (let i = 0; i < 60 * 150 && w.state.phase !== "won" && w.state.phase !== "lost"; i++) {
      const old: Warning[] = structuredClone(w.state.warnings);
      const place = new Map(units(w).map((u) => [u.id, [...u.pos]]));
      step(w, play(w.state, camera(w.state)));
      for (const e of w.state.events) {
        if (e.type === "warn") said.add(e.id);
        if (e.type !== "squashed") continue;
        const p = place.get(e.unit)!;
        assert.ok(old.some((d) => covers(d, p[0], p[2], 0.25) && d.t > 1), `seed ${seed}: hit at ${w.state.time.toFixed(1)} s`);
      }
      for (const d of w.state.warnings) assert.ok(said.has(d.id));
    }
  }
});

for (const world of READY) test(`${world}: the same setup and the same inputs give the same game`, () => {
  const play = () => {
    const g = createGame(setup({ world, seed: 5, round: roundOf(world, 2), from: { wave: 3, bossStage: 1 } }));
    const hand = PLAYERS.average(5);
    const camera = createCamera();
    const inputs: Input[] = [];
    let log = "";
    for (let i = 0; i < 60 * 60; i++) {
      const k = structuredClone(hand(g.state, camera(g.state)));
      inputs.push(k);
      g.step(k);
      log += g.state.events.map((e) => JSON.stringify(e)).join();
    }
    return { end: JSON.stringify(g.state), log, inputs };
  };
  const a = play();
  const b = play();
  assert.equal(a.end, b.end);
  assert.equal(a.log, b.log);
  // Also from the bare list of inputs, without the player.
  const g = createGame(setup({ world, seed: 5, round: roundOf(world, 2), from: { wave: 3, bossStage: 1 } }));
  for (const k of a.inputs) g.step(k);
  assert.equal(JSON.stringify(g.state), a.end);
});

for (const world of READY) test(`${world}: wild inputs never break a rule of the state`, () => {
  for (let seed = 1; seed <= 18; seed++) {
    const round = roundOf(world, (seed % 3) + 1);
    const w = createWorld(setup({ world, seed, round, pals: 3 + seed * 2, from: seed % 2 ? undefined : { wave: 3, bossStage: ((seed % 3) + 1) as 1 | 2 | 3 } }));
    const s = w.state;
    // Good players come far, and the noise on top brings the odd moments.
    const play = PLAYERS.average(seed);
    const camera = createCamera();
    let r = seed * 7919;
    const dice = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    let noise = 0;
    let wild: Input = input();
    for (let i = 0; i < 60 * 80; i++) {
      if (dice() < 0.01) {
        noise = 30;
        wild = input({ move: [dice() * 2 - 1, dice() * 2 - 1], action: dice() < 0.5, swap: dice() < 0.5, camera: dice() * 6 });
      }
      const k = play(s, camera(s));
      step(w, noise-- > 0 ? wild : k);
      const at = `seed ${seed}, ${s.time.toFixed(2)} s: `;
      const list = units(w);
      assert.ok(list.filter((u) => u.side === "hero").length <= MAX_HEROES && list.filter((u) => u.side === "crook").length <= MAX_CROOKS, at + "crowd");
      for (const u of list) {
        assert.ok(Number.isFinite(u.pos[0] + u.pos[1] + u.pos[2] + u.vel[0] + u.vel[2] + u.heading), at + "numbers");
        if (u.act === "carried") assert.equal(w.byId.get(u.carriedBy!)?.carries, u.id, at + "carried by nobody");
        if (u.act === "flying") assert.ok(w.flights.some((f) => f.id === u.id || f.riders.includes(u.id)), at + "flies alone");
        if (u.side === "hero") assert.ok(Math.hypot(u.pos[0], u.pos[2]) < 22.5, at + "left the square");
      }
      if (s.phase === "wave") assert.equal(s.left, list.filter((u) => u.side === "crook" && u.act !== "jailed").length, at + "left");
      assert.ok(active(w), at + "somebody is played");
      if (s.phase !== "lost") assert.notEqual(active(w).act, "turned", at + "a masked hero is played");
      if (s.phase === "won" || s.phase === "lost") break;
    }
  }
});

for (const world of READY) test(`${world}: whoever does not think does not win, also after losses`, () => {
  for (const who of ["none", "masher", "tapper", "circler"]) {
    for (let seed = 1; seed <= 6; seed++) {
      const r = run(setup({ world, seed, losses: seed % 2 ? 0 : 3 }), who, 200);
      assert.notEqual(r.end, "won", `${who}, seed ${seed}`);
    }
  }
});

for (const world of READY) test(`${world}: a step with the largest crowd is far below its budget`, () => {
  const w = createWorld(setup({ world, round: roundOf(world, 3), pals: 42 }));
  const play = PLAYERS.average(1);
  const camera = createCamera();
  const times: number[] = [];
  for (let i = 0; i < 60 * 30; i++) {
    const k = play(w.state, camera(w.state));
    const t = performance.now();
    step(w, k);
    times.push(performance.now() - t);
  }
  times.sort((a, b) => a - b);
  assert.ok(times[Math.floor(times.length * 0.95)] < 1.5, `95% below ${times[Math.floor(times.length * 0.95)].toFixed(2)} ms`);
});
