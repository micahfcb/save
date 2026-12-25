import assert from "node:assert/strict";
import { test } from "node:test";
import { cordLength, cordPath, type Wrap } from "../src/sim/cord.ts";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { hyp } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { MOST } from "../src/sim/trail.ts";
import type { World } from "../src/sim/world.ts";
import { WORLDS } from "../src/worlds/index.ts";
import { active, input, put, run, setup, units, type Log } from "./help/sim.ts";

const PEGS = WORLDS.chalk!.solids.filter((s) => s.look === "peg").map((s) => ({ x: s.pos[0], z: s.pos[2], r: 0.45 }));
const boss = (w: World) => w.state.boss!;
const did = (l: Log, what: string) => l.all.some((x) => x.e.type === "boss" && x.e.what === what);
function fight(stage = 1, more = {}): World {
  const w = createWorld(setup({ world: "chalk", pals: 42, from: { wave: 3, bossStage: stage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  for (const u of units(w)) if (u.kind === "pal") put(u, 16, 14);
  return w;
}
/** Moves the stick towards a place. The camera looks north. */
const towards = (w: World, x: number, z: number, speed = 1) => {
  const a = active(w).pos;
  const d = hyp(x - a[0], z - a[2]) || 1;
  return { move: [((x - a[0]) / d) * speed, (-(z - a[2]) / d) * speed] as [number, number] };
};
/** Round this peg, at a distance of r. */
const round = (w: World, i: number, r = 3.4, way = 1, speed = 0.8) => {
  const a = active(w).pos;
  const d = hyp(a[0] - PEGS[i].x, a[2] - PEGS[i].z);
  const to = Math.atan2(a[2] - PEGS[i].z, a[0] - PEGS[i].x) + way * (d > r * 1.4 ? Math.acos(r / d) : 0.6);
  return towards(w, PEGS[i].x + Math.cos(to) * r, PEGS[i].z + Math.sin(to) * r, speed);
};
const wraps = (w: World): Wrap[] => Array.from({ length: boss(w).x.n }, (_, i) => ({ peg: boss(w).x[`p${i}`], side: boss(w).x[`d${i}`], turn: boss(w).x[`w${i}`] }));

test("round the peg where the arrow points: tight, plug, dizzy, and he can be lifted", () => {
  const w = fight();
  let l = run(w, 25, () => (w.state.hint === "round" ? towards(w, w.state.hintAt![0], w.state.hintAt![2]) : {}), () => boss(w).act === "tight");
  assert.ok(did(l, "nearly") && did(l, "tight"), boss(w).act);
  assert.equal(boss(w).parts!.length, 0);
  l = run(w, 4, {}, () => boss(w).act === "dizzy");
  assert.ok(did(l, "plug"));
  assert.equal(boss(w).x.n, 0);
  assert.equal(w.state.hint, "grab");
  put(active(w), boss(w).pos[0], boss(w).pos[2] + 2.6);
  run(w, 0.05);
  assert.equal(w.state.grabs, "grab");
});

test("each peg works, in both directions", () => {
  for (const i of [0, 1, 2]) for (const way of [1, -1]) {
    const w = fight();
    run(w, 60, () => {
      active(w).mind.safe = 1;
      return round(w, i, 3.4, way);
    }, () => boss(w).act === "tight");
    assert.equal(boss(w).act, "tight", `peg ${i}, ${way}`);
  }
});

test("running away in a straight line, and wide circles, never pull the plug", () => {
  for (const way of [1, -1]) {
    const w = fight();
    const l = run(w, 90, (t) => {
      active(w).mind.safe = 1;
      const h = (way * t * 7.2) / 13;
      return towards(w, Math.cos(h) * 13, 2 + Math.sin(h) * 13);
    });
    assert.ok(!did(l, "plug"));
  }
  const v = fight();
  const l = run(v, 40, (t) => {
    active(v).mind.safe = 1;
    return towards(v, t % 10 < 5 ? -15 : 15, 10);
  });
  assert.ok(!did(l, "plug"));
});

test("the cord comes off again when he goes back, and its length never jumps", () => {
  const w = fight();
  const len = () => cordLength(cordPath(boss(w).x.sx, boss(w).x.sz, wraps(w), PEGS, boss(w).pos[0], boss(w).pos[2]));
  let was = len();
  let most = 0;
  run(w, 12, () => {
    active(w).mind.safe = 1;
    const now = len();
    assert.ok(Math.abs(now - was) < 0.35, `${(now - was).toFixed(2)} m in one step`);
    was = now;
    most = Math.max(most, boss(w).x.turns);
    return round(w, 1, 3.4, most > 0.6 ? -1 : 1);
  }, () => most > 0.6 && boss(w).x.turns < 0.2);
  assert.ok(most > 0.6 && boss(w).x.turns < 0.2, `${most.toFixed(2)}, ${boss(w).x.turns.toFixed(2)}`);
});

test("he never stands in a peg that is there, and the line has at most 24 dots with the hero at its end", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = createWorld(setup({ world: "chalk", seed, pals: 42, from: { wave: 3, bossStage: ((seed % 3) + 1) as 1 | 2 | 3 } }));
    const hand = PLAYERS[seed % 2 ? "beginner" : "planner"](seed);
    const camera = createCamera();
    while (w.state.time < 80 && w.state.phase !== "won") {
      step(w, hand(w.state, camera(w.state)));
      const b = w.state.boss;
      if (!b) continue;
      const line = b.parts!;
      assert.ok(line.length <= MOST);
      if (w.state.phase === "boss" && b.act === "follow" && line.length) assert.ok(hyp(line.at(-1)!.pos[0] - active(w).pos[0], line.at(-1)!.pos[2] - active(w).pos[2]) < 1);
      if (["carried", "flying", "jailed", "slip"].includes(b.act)) continue;
      PEGS.forEach((p, i) => assert.ok(b.x[`gone${i}`] >= 1 || b.act === "dizzy" && b.t < 0.4 || hyp(p.x - b.pos[0], p.z - b.pos[2]) > 2.3, `seed ${seed}, ${w.state.time.toFixed(1)} s, ${b.act}`));
    }
  }
});

test("he sucks only after a warning of 1.3 s or more, and exactly what is drawn is hit", () => {
  const w = fight();
  const a = active(w);
  const near = put(units(w).find((u) => u.kind === "pal")!, 0, 0);
  run(w, 20, {}, () => boss(w).act === "swell");
  const mark = w.state.warnings[0];
  assert.ok(mark.dur >= 1.3 && w.state.warnings.length === 1);
  assert.equal(w.state.hint, "dodge");
  run(w, 3, () => {
    put(near, boss(w).pos[0] - Math.sin(boss(w).heading) * 4, boss(w).pos[2] + Math.cos(boss(w).heading) * 4);
    return {};
  }, () => boss(w).act === "suck");
  assert.ok(covers(mark, a.pos[0], a.pos[2]) && !covers(mark, near.pos[0], near.pos[2]));
  run(w, 0.05);
  assert.equal(a.act, "squashed");
  assert.notEqual(near.act, "squashed");
  run(w, 0.6);
  assert.equal(w.state.warnings.length, 0);
});

test("a ball goes in and comes back harmless, and there is no mark on him", () => {
  const w = fight();
  const b = boss(w);
  const a = put(active(w), b.pos[0], b.pos[2] + 6.5);
  a.heading = 0;
  step(w, input());
  assert.notEqual(w.state.target, -1);
  const l = run(w, 5, (t) => ({ action: t < 0.1 }), () => w.state.time > 1 && w.state.ball.back === 1 && boss(w).x.full > 0 && boss(w).act !== "gulp");
  assert.ok(did(l, "gulp") && did(l, "spit"));
  assert.equal(w.state.ball.state, "ready");
  assert.ok(boss(w).x.ball === 0 && !l.squashed);
});

test("stage 3: he wipes one peg away after he has gone there, never one with cord, and it is no wall until it is back", () => {
  let gone = 0;
  let back = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const w = fight(3, { seed });
    run(w, 70, (t) => {
      active(w).mind.safe = 1;
      return t < 45 ? {} : round(w, 1);
    }, () => {
      const b = boss(w);
      const out = [0, 1, 2].filter((i) => b.x[`gone${i}`] > 0);
      assert.ok(out.length <= 1);
      for (const e of w.state.events) if (e.type === "boss") {
        if (e.what === "gone") gone++;
        if (e.what === "back") back++;
      }
      for (const i of out) {
        assert.ok(!wraps(w).some((r) => r.peg === i), "the cord is round it");
        const block = w.ground.blocks.find((k) => k.id === `peg-${i + 1}`)!;
        assert.equal(block.off, b.x[`gone${i}`] >= 1);
      }
      return b.act === "dizzy";
    });
  }
  assert.ok(gone >= 10 && back >= 5, `${gone} gone, ${back} back`);
});

test("the show does the whole trick once in safety, and after a loss there is only the entrance", () => {
  const w = createWorld(setup({ world: "chalk", pals: 42, from: { wave: 3, bossStage: 1 } }));
  const acts = new Set<string>();
  let demo = 0;
  while (w.state.phase !== "boss") {
    step(w, input({ action: w.state.time % 0.5 < 0.1 }));
    assert.equal(w.state.warnings.length, 0);
    assert.notEqual(w.state.button, "toss");
    if (w.state.boss) acts.add(boss(w).act);
    if (w.state.events.some((e) => e.type === "boss" && e.what === "demo")) demo++;
  }
  assert.equal(demo, 1);
  for (const act of ["enter", "follow", "tight", "pop", "dizzy"]) assert.ok(acts.has(act), act);
  assert.equal(boss(w).x.n, 0);
  const v = createWorld(setup({ world: "chalk", pals: 42, losses: 1, from: { wave: 3, bossStage: 2 } }));
  while (v.state.phase !== "boss") step(v, input());
  assert.ok(v.state.time < 4.5, `${v.state.time.toFixed(1)} s`);
});

test("after a long time in vain less cord is enough, but not for somebody who hammers the button", () => {
  const w = fight();
  const v = fight();
  for (const [g, action] of [[w, false], [v, true]] as const) run(g, 75, (t) => {
    active(g).mind.safe = 1;
    return { move: [Math.sin(t), Math.cos(t)], action: action && t % 0.3 < 0.1 };
  });
  assert.ok(boss(w).x.vain > 40, `${boss(w).x.vain}`);
  assert.ok(boss(v).x.vain < 15, `${boss(v).x.vain}`);
});

test("the first wave: the sneaks follow the line and stay behind the hero, and whoever is led round a peg gets dizzy", () => {
  const w = createWorld(setup({ world: "chalk", pals: 3 }));
  while (w.state.phase !== "wave") step(w, input());
  // Alone with one of them, without the pals who would hold him.
  w.state.units = units(w).filter((u) => u.id === w.state.active || u.id === w.state.partner || (u.kind === "sneak" && !units(w).some((o) => o.kind === "sneak" && o.id < u.id)));
  for (const id of [...w.byId.keys()]) if (!w.state.units.some((u) => u.id === id)) w.byId.delete(id);
  const c = units(w).find((u) => u.side === "crook")!;
  put(active(w), 0, 11);
  put(c, 0, 14.5);
  let near = 99;
  run(w, 20, () => round(w, 2, 3.2, 1, 0.65), () => {
    near = Math.min(near, hyp(c.pos[0] - active(w).pos[0], c.pos[2] - active(w).pos[2]));
    return c.act === "dizzy";
  });
  assert.equal(c.act, "dizzy");
  assert.ok(near > 1, `${near.toFixed(1)} m`);
  const later = createWorld(setup({ world: "chalk", from: { wave: 2 } }));
  run(later, 5);
  assert.equal(later.state.trail, undefined);
});

test("slow players win, and whoever circles and presses without looking does not", () => {
  let won = 0;
  let plugs = 0;
  for (let seed = 1; seed <= 12; seed++) if (play(setup({ world: "chalk", seed, pals: 42, from: { wave: 3, bossStage: 1 } }), "slow", 900).end === "won") won++;
  assert.ok(won >= 10, `${won} of 12`);
  for (let seed = 1; seed <= 12; seed++) {
    const r = play(setup({ world: "chalk", seed, pals: 42, from: { wave: 3, bossStage: 3 } }), "circler", 200);
    assert.notEqual(r.end, "won");
    plugs += r.events["boss:plug"] ?? 0;
  }
  assert.ok(plugs <= 3, `${plugs} plugs by chance`);
});

/** Flies about far from the pegs, and taps nothing. */
const strolls = (w: World, t: number) => {
  active(w).mind.safe = 1;
  return towards(w, t % 6 < 3 ? -12 : 12, 13);
};
test("whoever finds no plug sees it once more: the partner flies round the peg, he follows her line, and the rest is for the player", () => {
  const w = fight();
  let began = 0;
  let most = 0;
  let hers = 0;
  let steps = 0;
  const l = run(w, 110, (t) => {
    const b = boss(w);
    if (b.x.teach) {
      began ||= b.x.vain;
      steps++;
      most = Math.max(most, b.x.turns);
      const p = units(w).find((u) => u.id === w.state.partner)!;
      const end = b.parts!.at(-1);
      if (end && hyp(end.pos[0] - p.pos[0], end.pos[2] - p.pos[2]) < 0.5) hers++;
      assert.notEqual(b.act, "swell");
    }
    return strolls(w, t);
  }, () => boss(w).x.lessons === 1 && !boss(w).x.teach);
  assert.ok(did(l, "teach") && did(l, "turn"));
  assert.ok(began >= 45 && began <= 60, `${began}`);
  assert.ok(hers > steps * 0.9, "the line is hers");
  assert.ok(most > 0.5 && most <= 0.62, `${most}`);
  assert.ok(!did(l, "plug"));
  // He waits at the peg with what is wound.
  run(w, 4, (t) => strolls(w, t));
  assert.ok(boss(w).x.turns > 0.5, `${boss(w).x.turns}`);
  // And now the player.
  const more = run(w, 14, () => {
    active(w).mind.safe = 1;
    return round(w, boss(w).x.aim, 3.3, boss(w).x.way);
  }, () => boss(w).act === "tight");
  assert.ok(did(more, "tight"));
});

test("the lessons never pull the plug alone, each one leaves less to do, and nobody who hammers gets one", () => {
  const w = fight();
  let was = 0;
  const l = run(w, 260, () => {
    const a = active(w);
    a.mind.safe = 1;
    // Always at the rim, far away from every peg.
    put(a, -15 + Math.sin(w.state.time) * 0.5, 14);
    was = Math.max(was, boss(w).x.lessons);
    return input({ move: [0.6, 0] });
  });
  assert.ok(was >= 4, `${was} lessons`);
  assert.ok(!did(l, "plug"));
  const v = fight();
  const m = run(v, 150, (t) => {
    active(v).mind.safe = 1;
    return { move: [Math.sin(t), Math.cos(t)], action: t % 0.3 < 0.1 };
  });
  assert.ok(!did(m, "teach"));
});
