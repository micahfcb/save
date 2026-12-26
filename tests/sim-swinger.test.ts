import assert from "node:assert/strict";
import { test } from "node:test";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { playground } from "../src/sim/levels/playground.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, input, put, run, setup, stage, units, type Log } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "playground", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  // No leaps while a test works on something else.
  w.state.boss!.x.jumps = 99;
  return w;
};
const said = (l: Log) => l.all.flatMap(({ e }) => (e.type === "boss" ? [e.what] : []));
/** The hero stands on the lighted place and looks at him. */
function stand(w: World, side = 1): void {
  const b = w.state.boss!;
  const p = b.parts![side > 0 ? 0 : 1];
  put(active(w), p.pos[0], p.pos[2]).heading = p.heading;
}
function hangs(w: World): void {
  const b = w.state.boss!;
  run(w, 12, {}, () => b.act === "hang" && b.x.lit === 1);
  assert.deepEqual([b.act, b.x.lit], ["hang", 1]);
}
/** Waits for the moment and pushes once from behind. */
function push(w: World): void {
  const b = w.state.boss!;
  hangs(w);
  const lit = b.parts!.findIndex((p) => p.act === "lit");
  const up = b.x.up;
  const l = run(w, 2, (t) => (t < 0.1 && put(active(w), b.parts![lit].pos[0], b.parts![lit].pos[2]).heading !== (active(w).heading = b.parts![lit].heading) ? {} : { action: t > 0.1 && t < 0.15 }), () => b.x.up > up);
  assert.ok(said(l).includes("push"), said(l).join());
  run(w, 2, {}, () => b.act !== "hang");
}
function finish(w: World): void {
  const b = w.state.boss!;
  while (b.x.up < b.x.need) push(w);
  run(w, 4, {}, () => b.act === "knot");
  assert.equal(b.act, "knot");
  put(active(w), b.pos[0], b.pos[2] + 4).heading = 0;
  run(w, 5, (t) => ({ action: t % 1.4 < 0.05 }), () => b.act === "hit");
  assert.equal(b.act, "hit");
}

test("the waves: 16 to 30 bad guys, never more than eight at once", () => {
  const waves = playground[0].waves;
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30, `${waves.flat().length}`);
  assert.ok(waves.every((v) => v.length <= 8));
});

test("the empty tire hurts nobody, and pushed from behind it knocks a crook down", () => {
  const w = stage(0, 6, { world: "playground" });
  const { x, parts: [p] } = w.state.idea!;
  const u = crook(w, "sneak", 0, -1.5);
  run(w, 8, () => (put(active(w), 0, -1.5), put(u, 0, -4.5), {}), () => w.state.phase !== "wave");
  assert.equal(active(w).act, "idle");
  put(u, 0, -1.5);
  run(w, 8, () => (put(u, 0, -1.5), {}), () => p.act === "hang" && p.t < 0.1);
  put(active(w), Math.sin(x.e) * 7.4, -1.5).heading = -x.e;
  const l = run(w, 4, (t) => ({ action: t < 0.05 }), () => p.act === "whee" && p.t > 1.2);
  assert.ok(said(l).includes("push") && said(l).includes("tire"), said(l).join());
  assert.equal(u.act, "dizzy");
});

test("the show pushes him once, is harmless, and leaves nothing behind", () => {
  const w = createWorld(setup({ world: "playground", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let kicks = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
    kicks += w.state.events.filter((e) => e.type === "kick").length;
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.ok(["hang", "over", "knot"].every((a) => seen.has(a)), [...seen].join());
  assert.equal(kicks, 1);
  assert.deepEqual([w.state.boss!.x.lost, w.state.boss!.x.up], [0, 0]);
});

test("three rounds: push him, over the bar he goes, one kick each, then he is lifted and the level is won", () => {
  const w = start(1);
  const b = w.state.boss!;
  finish(w);
  run(w, 3, {}, () => b.act === "climb");
  assert.deepEqual([b.stage, b.x.lost], [2, 1]);
  b.x.jumps = 99;
  finish(w);
  run(w, 3, {}, () => b.act === "climb");
  assert.deepEqual([b.stage, b.x.lost], [3, 2]);
  b.x.jumps = 99;
  finish(w);
  run(w, 3, {}, () => b.act === "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 1);
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  assert.equal(active(w).carries, -1);
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("from the front a kick is no push, and neither is one while he flies", () => {
  const w = start(1);
  const b = w.state.boss!;
  hangs(w);
  put(active(w), b.pos[0] - Math.sin(b.x.e) * 5, b.pos[2]).heading = b.x.e;
  const l = run(w, 1.2, (t) => ({ action: t < 0.05 }));
  assert.ok(said(l).includes("against"), said(l).join());
  assert.equal(b.x.up, 0);
  run(w, 5, {}, () => b.act === "swoosh");
  put(active(w), 0, 3).heading = 0;
  run(w, 1, (t) => ({ action: t < 0.05 }));
  assert.equal(b.x.up, 0);
});

test("whoever only hammers the button never gets him over the bar", () => {
  const w = start(1);
  const b = w.state.boss!;
  let over = 0;
  let whirls = 0;
  run(w, 60, (t) => (stand(w, b.x.e > 0 ? 1 : -1), { action: Math.round(t * 60) % 12 < 2 }), () => {
    for (const e of w.state.events) if (e.type === "boss") {
      if (e.what === "over") over++;
      if (e.what === "whirl") whirls++;
    }
    return w.state.phase !== "boss";
  });
  assert.ok(whirls >= 3 && b.x.lost === 0, `${over} over, ${whirls} whirled, lost ${b.x.lost}`);
});

test("his strip is announced for as long as he hangs, and only hits in the red", () => {
  const w = start(1);
  const b = w.state.boss!;
  hangs(w);
  const line = w.state.warnings.find((d) => d.id === b.x.m0)!;
  assert.ok(b.dur >= 1.6);
  const prey = active(w);
  put(prey, 0, b.pos[2]);
  assert.ok(covers(line, 0, b.pos[2]));
  const hit = run(w, 5, () => (put(prey, 0, b.pos[2]), {}), () => prey.act === "squashed" || b.act === "round");
  assert.ok(hit.all.some(({ e }) => e.type === "squashed" && e.unit === prey.id));
  const v = start(1);
  hangs(v);
  const free = run(v, 5, () => (put(active(v), 0, v.state.boss!.pos[2] + 2.6), {}), () => v.state.boss!.act === "swoosh" && v.state.boss!.t > 1.1);
  assert.ok(!free.all.some(({ e }) => e.type === "squashed" && e.unit === active(v).id));
});

test("in the second round he comes back another way, in the third he jumps to the other tire", () => {
  const w = start(2);
  const b = w.state.boss!;
  const e = b.x.e;
  run(w, 12, {}, () => b.act === "round");
  assert.equal(b.act, "round");
  hangs(w);
  assert.ok(Math.abs(Math.sin(b.x.e - e)) > 0.4);
  const v = start(3);
  const c = v.state.boss!;
  const hooks = new Set<number>();
  run(v, 25, {}, () => (hooks.add(c.x.hook), false));
  assert.deepEqual([...hooks].sort(), [1, 2]);
});

test("he leaps at somebody: the ring stands still at the end, and one step aside is enough", () => {
  const w = start(1);
  const b = w.state.boss!;
  b.x.jumps = 0;
  put(active(w), 5, 5);
  // Whoever stands still for long is left alone, so he moves a little.
  run(w, 14, (t) => ({ move: [Math.sin(t * 3) * 0.4, 0] }), () => b.act === "look");
  assert.equal(b.act, "look");
  assert.ok(b.dur >= 1.6);
  const prey = active(w);
  b.x.prey = prey.id;
  run(w, b.dur - 0.45);
  const to = [b.x.dx, b.x.dz];
  put(prey, prey.pos[0] + 3.2, prey.pos[2]);
  const l = run(w, 2, {}, () => b.act === "flop");
  assert.ok(Math.hypot(b.pos[0] - to[0], b.pos[2] - to[1]) < 0.1);
  assert.ok(!l.all.some(({ e }) => e.type === "squashed" && e.unit === prey.id));
});

test("after a while in vain the partner pushes, and the kick is left for the player", () => {
  const w = start(1);
  const b = w.state.boss!;
  let taught = false;
  run(w, 120, (t) => ({ move: [Math.sin(t * 0.7), 0.2] }), () => (taught ||= w.state.events.some((e) => e.type === "boss" && e.what === "teach")) || w.state.phase !== "boss");
  assert.ok(taught);
  assert.equal(b.x.lost, 0);
});

test("the sign leads to the nearer place, and at the place to him, only while a kick counts", () => {
  const w = start(1);
  const b = w.state.boss!;
  hangs(w);
  put(active(w), -9, 9);
  step(w, input());
  assert.equal(w.state.hint, "behind");
  stand(w);
  run(w, 0.1);
  assert.equal(w.state.hint, "push");
  run(w, 5, () => (stand(w), {}), () => b.act === "swoosh" && b.t > 0.3);
  assert.notEqual(w.state.hint, "push");
});

test("the big swing of the hero takes three crooks with it and brings him back", () => {
  const w = stage(0, 12, { world: "playground", team: ["swinger", "lamine"], pals: 5 });
  const c = [[2.6, 9.4], [0, 6.8], [-2.6, 9.4]].map(([x, z]) => crook(w, "sneak", x, z));
  run(w, 2, (t) => ({ action: t < 0.05 }));
  assert.ok(c.every((u) => u.act !== "idle" && u.side === "crook"), c.map((u) => u.act).join());
  assert.equal(w.state.powers?.length ?? 0, 0);
  assert.ok(Math.hypot(active(w).pos[0], active(w).pos[2] - 12) < 1);
});

test("an average player wins with every team", () => {
  for (const team of [undefined, ["lamine", "sprinkle"], ["swinger", "lamine", "sprinkle"], ["octopus", "word"], ["sock", "ghost"]] as const) {
    const w = createWorld(setup({ world: "playground", pals: 42, seed: 3, ...(team && { team: [...team] }) }));
    const hand = PLAYERS.average(3);
    const camera = createCamera();
    while (w.state.time < 600 && w.state.phase !== "lost" && w.state.phase !== "won") step(w, hand(w.state, camera(w.state)));
    assert.equal(w.state.phase, "won", `${team}: wave ${w.state.wave}, stage ${w.state.boss?.stage}`);
    assert.ok(units(w).length > 0);
  }
});
