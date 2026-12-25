import assert from "node:assert/strict";
import { test } from "node:test";
import { DOTS } from "../src/sim/bosses/scribble.ts";
import { covers } from "../src/sim/danger.ts";
import { isFree } from "../src/sim/ground.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { crayon } from "../src/sim/levels/crayon.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import type { World } from "../src/sim/world.ts";
import { active, input, put, run, setup, units } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "crayon", pals: 5, from: { wave: 4, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 40) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
const dots = (w: World) => w.state.boss!.parts!.filter((p) => p.act === "dot") as (NonNullable<NonNullable<World["state"]["boss"]>["parts"]>[number] & { slot: number; from: number })[];
const there = (w: World) => dots(w).filter((p) => p.t === 0 && w.state.boss!.x[`drawn${p.slot}`] >= p.from);
const real = (w: World) => there(w).filter((p) => p.slot === w.state.boss!.x.real);
/** Runs from line to line. */
function rub(w: World, some = real, seconds = 20): void {
  let camera = 0;
  run(w, seconds, () => {
    camera = 0;
    const a = active(w).pos;
    const p = some(w).sort((m, n) => Math.hypot(m.pos[0] - a[0], m.pos[2] - a[2]) - Math.hypot(n.pos[0] - a[0], n.pos[2] - a[2]))[0];
    if (!p) return input();
    const d = Math.hypot(p.pos[0] - a[0], p.pos[2] - a[2]) || 1;
    return input({ move: [(p.pos[0] - a[0]) / d, -(p.pos[2] - a[2]) / d], camera });
  }, () => w.state.boss!.act === "stare");
}
const kick = (w: World) => {
  const b = until(w, "tangled");
  put(active(w), b.pos[0], b.pos[2] + 5).heading = 0;
  // A crook whose lid hangs can be nearer: then the second kick is for him.
  run(w, 4.5, (t) => ({ action: t % 1.5 > 1 && t % 1.5 < 1.1 }), () => w.state.boss!.act === "snap");
  assert.equal(b.act, "snap");
};

test("the waves: 32 bad guys, never more than eight at once, all four kinds", () => {
  const waves = crayon[0].waves;
  assert.equal(waves.flat().length, 32);
  assert.ok(waves.every((v) => v.length <= 8));
  assert.equal(new Set(waves.flat()).size, 4);
});

test("the show is harmless, and leaves nothing behind", () => {
  const w = createWorld(setup({ world: "crayon", pals: 5, from: { wave: 4, bossStage: 1 } }));
  let stood = false;
  while (w.state.phase !== "boss") {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
    stood ||= w.state.boss?.x.fig === 1;
  }
  assert.ok(stood);
  const b = w.state.boss!;
  assert.deepEqual([b.x.fig, b.x.pic0, b.x.demo], [0, 0, 0]);
});

test("four crayons: rubbed out by running, one kick each, then he is lifted and the level is won", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const [left, stage] of [[4, 1], [3, 2], [2, 3], [1, 3]]) {
    until(w, "draw");
    assert.deepEqual([b.x.left, b.stage], [left, stage]);
    rub(w);
    assert.equal(b.act, "stare", `crayon ${left}: ${b.x.rub}`);
    kick(w);
    assert.equal(b.x.left, left - 1);
  }
  until(w, "dizzy", 5);
  put(active(w), 0, -8);
  b.pos[0] = 0;
  b.pos[2] = -9;
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  assert.equal(active(w).carries, -1, `${b.act} ${w.state.grabs}`);
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("every place can be reached, all of them are drawn at the end, and there are never more than the picture can show", () => {
  for (const stage of [1, 2, 3] as const) for (const [x, z] of [[0, 15], [15, 0], [-14, -5], [0, 0], [6, -9]]) {
    const w = start(stage);
    put(active(w), x, z);
    until(w, "draw");
    assert.ok(dots(w).length <= DOTS);
    for (const p of dots(w)) assert.ok(isFree(w.ground, p.pos[0], p.pos[2], 0.5), `stage ${stage}, hero at ${x}, ${z}: ${p.pos}`);
    put(active(w), 19, 15);
    until(w, "admire");
    assert.ok(dots(w).every((p) => w.state.boss!.x[`drawn${p.slot}`] >= p.from));
  }
});

test("only running rubs: neither standing on a line, nor a ball, nor a kick at him", () => {
  const w = start(1);
  const b = until(w, "draw");
  run(w, 6);
  const p = there(w)[2];
  put(active(w), p.pos[0], p.pos[2]);
  run(w, 0.5, (t) => ({ action: t < 0.2 }));
  assert.equal(b.act, "draw");
  assert.equal(p.t, 0);
});

test("of the two pictures only the one with eyes counts, and he laughs once about the other", () => {
  const w = start(3);
  const b = until(w, "draw");
  assert.equal(b.x[`pic${b.x.real}`], 3);
  assert.equal(b.x[`pic${1 - b.x.real}`], 4);
  let laughs = 0;
  let last = 0;
  run(w, 14, () => {
    laughs += w.state.events.filter((e) => e.type === "boss" && e.what === "fooled").length;
    const a = active(w);
    const p = there(w).filter((q) => q.slot !== b.x.real)[0];
    if (p) put(a, p.pos[0], p.pos[2]);
    last = b.x.rub;
    return input({ move: [0, 1] });
  }, () => b.act === "admire");
  assert.equal(laughs, 1);
  assert.ok(last < 0.5, `${last}`);
  run(w, 2, {}, () => b.x.fig > 0);
  assert.equal(b.x.fig, 3);
});

test("the partner rubs in the last picture, shows it once in the first one, and never does it alone", () => {
  const w = start(3);
  const b = w.state.boss!;
  b.x.left = 1;
  put(active(w), 16, 12);
  until(w, "draw");
  until(w, "admire");
  const mine = dots(w).filter((p) => p.t > 0).length;
  assert.ok(mine >= 4 && mine <= 7, `${mine} in the last one`);
  assert.ok(b.x.rub < 0.6);
  const one = start(1);
  until(one, "draw");
  until(one, "admire");
  assert.ok(dots(one).filter((p) => p.t > 0).length >= 2, "she shows it");
  assert.ok(one.state.boss!.x.rub < 0.6);
  until(one, "draw", 30);
  until(one, "admire");
  assert.equal(dots(one).filter((p) => p.t > 0).length, 0, "once");
});

test("a finished picture stands up and falls once, on a line that is shown long before, and whoever steps aside is not hit", () => {
  for (const stage of [1, 2, 3] as const) for (const away of [false, true]) {
    const w = start(stage);
    const a = active(w);
    let shown = 0;
    let falls = 0;
    let hits = 0;
    run(w, 34, () => {
      const d = w.state.warnings[0];
      if (d) shown = Math.max(shown, d.dur);
      for (const e of w.state.events) {
        if (e.type === "boss" && e.what === "flop") falls++;
        if (e.type === "squashed" && e.unit === a.id) hits++;
      }
      // After 0.7 s of the warning he runs to the side.
      if (!away || !d || d.t < 0.7 || d.shape.kind !== "line" || !covers(d, a.pos[0], a.pos[2], 0.5)) return input();
      const x = -(d.shape.to[2] - d.pos[2]);
      const z = d.shape.to[0] - d.pos[0];
      const l = Math.hypot(x, z);
      return input({ move: [x / l, -z / l] });
    }, () => falls > 0);
    assert.equal(falls, 1, `stage ${stage}`);
    assert.ok(shown >= 1.6, `${shown}`);
    if (away) assert.equal(hits, 0, `stage ${stage}`);
    else assert.ok(hits > 0 || a.act === "squashed", `stage ${stage}: whoever stands there is hit`);
    run(w, 2);
    assert.equal(w.state.warnings.length, 0);
    assert.equal(w.state.boss!.x.fig, 0);
  }
});

test("two lids stand before the rocket, and they hang while he is tangled", () => {
  const w = start(2);
  until(w, "draw");
  const lids = () => units(w).filter((u) => u.side === "crook" && u.kind === "shield");
  assert.equal(lids().length, 2);
  w.state.boss!.x.vain = 3;
  rub(w);
  until(w, "tangled");
  assert.ok(lids().every((u) => u.act === "rest"));
});

test("signs: rub at a line that is there, kick when he is tangled, grab at the end", () => {
  const w = start(1);
  const b = until(w, "draw");
  run(w, 2);
  assert.equal(w.state.hint, "rub");
  assert.ok(there(w).some((p) => p.pos[0] === w.state.hintAt![0] && p.pos[2] === w.state.hintAt![2]));
  rub(w);
  until(w, "tangled");
  step(w, input());
  assert.equal(w.state.hint, "kick");
  assert.deepEqual(w.state.hintAt, b.pos);
  kick(w);
  b.x.left = 0;
  until(w, "dizzy", 4);
  run(w, 2.3);
  assert.equal(w.state.hint, "grab");
});

test("a bomb breaks a crayon too, and whoever leaves him tangled gets the same picture again, easier", () => {
  const w = start(1);
  const b = until(w, "draw");
  rub(w);
  const need = b.x.need;
  until(w, "untangle", 12);
  until(w, "draw");
  assert.equal(b.x.left, 4);
  assert.ok(b.x.need < need);
  rub(w);
  until(w, "tangled");
  if (active(w).kind !== "sprinkle") step(w, input({ swap: true }));
  run(w, 1.2);
  put(active(w), b.pos[0], b.pos[2] + 3.5).heading = 0;
  run(w, 2, (t) => ({ action: t > 0.1 && t < 0.2 }), () => b.x.left === 3);
  assert.equal(b.x.left, 3);
});

test("beginners and average players win, and nobody wins without a thought", () => {
  for (const [who, least, most] of [["beginner", 40, 40], ["average", 40, 40], ["slow", 38, 40], ["masher", 0, 0], ["tapper", 0, 0], ["circler", 0, 0], ["none", 0, 0], ["holder", 0, 2]] as const) {
    let won = 0;
    // 40 seeds for those who play. tests/balance.ts measures more of the others, they take long to lose.
    for (let seed = 1; seed <= (least ? 40 : 10); seed++) if (play(setup({ world: "crayon", seed, pals: 42, from: { wave: 4, bossStage: 1 } }), who, who === "slow" ? 900 : 300).end === "won") won++;
    assert.ok(won >= least && won <= most, `${who}: ${won}`);
  }
});

test("a step of the fight is far below its budget", () => {
  const w = start(3, { pals: 42 });
  const hand = PLAYERS.beginner(1);
  const camera = createCamera();
  const from = performance.now();
  for (let i = 0; i < 60 * 30; i++) step(w, hand(w.state, camera(w.state)));
  assert.ok((performance.now() - from) / 1800 < 1.5);
});

test("the show: the partner wipes one line of the small lion away, and the friends are beside it", () => {
  const w = createWorld(setup({ world: "crayon", pals: 42, from: { wave: 4, bossStage: 1 } }));
  let wiped = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    const b = w.state.boss;
    wiped += w.state.events.filter((e) => e.type === "boss" && e.what === "rub").length;
    if (b?.x.demo && b.act === "draw" && b.t > 1) for (const u of units(w)) if (u.kind === "pal") assert.ok(Math.hypot(u.pos[0] - b.x.px0, u.pos[2] - b.x.pz0) > 1, "on the lion");
  }
  assert.equal(wiped, 3);
});

test("after tries in vain the partner rubs again and less is enough, but the last places are for the player", () => {
  const w = start(1);
  const b = w.state.boss!;
  const needs: number[] = [];
  const hers: number[] = [];
  let was = "";
  let spoiled = 0;
  run(w, 200, () => {
    const a = active(w);
    a.mind.safe = 1;
    put(a, 17, 14);
    if (was === "draw" && b.act !== "draw") {
      needs.push(b.x.need);
      hers.push(b.x.own);
    }
    was = b.act;
    spoiled += w.state.events.filter((e) => e.type === "boss" && e.what === "spoiled").length;
    return input();
  }, () => needs.length === 6);
  assert.equal(needs.length, 6);
  assert.equal(spoiled, 0, "she never does it alone");
  assert.equal(hers[1], 0);
  assert.ok(hers.slice(2).every((n, i) => n > 0 && n < needs[i + 2]), hers.join(" "));
  assert.ok(needs[5] <= needs[0] / 2, needs.join(" "));
  // Now he runs over what is left.
  until(w, "draw", 30);
  run(w, 2);
  rub(w);
  assert.equal(b.act, "stare");
});

test("no help for somebody who hammers the button", () => {
  const w = start(1);
  run(w, 110, (t) => {
    const a = active(w);
    a.mind.safe = 1;
    put(a, 17, 14);
    return input({ action: t % 0.3 < 0.1 });
  });
  assert.ok(w.state.boss!.x.vain >= 3);
  assert.equal(w.state.boss!.x.aid, 0);
});
