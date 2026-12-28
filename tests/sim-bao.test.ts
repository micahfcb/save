import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input } from "../src/contract.ts";
import { R } from "../src/sim/bosses/bao.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { dimsum } from "../src/sim/levels/dimsum.ts";
import { run as play } from "../src/sim/players/run.ts";
import { usePower } from "../src/sim/powers/index.ts";
import type { World } from "../src/sim/world.ts";
import { VENTS } from "../src/worlds/dimsum.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const NAMES = ["fish", "flower", "leaf"];
const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "dimsum", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const b = (w: World) => w.state.boss!;
const part = (w: World, id: string) => b(w).parts!.find((p) => p.id === id)!;
const said = (log: Log, what: string) => log.all.filter(({ e }) => e.type === "boss" && e.what === what).length;
/** The hero stays at this place, whatever happens, and presses that. */
const stay = (w: World, p: () => readonly number[], seconds: number, press: (t: number) => Partial<Input> = () => ({}), until?: () => boolean) =>
  run(w, seconds, (t) => { if (["idle", "move"].includes(active(w).act)) put(active(w), p()[0], p()[2]); return press(t); }, until);
const GRAB = (t: number) => ({ grab: t > 0.4 && t < 0.5 });
/** The sign, as soon as it is not about his roll. */
const sign = (w: World, p: () => readonly number[]) => { stay(w, p, 0.4); stay(w, p, 8, undefined, () => /^(get|put)/.test(w.state.hint ?? "")); return w.state.hint; };
/** Takes thing `i` (1 to 4). A roll in between makes him drop it, then he takes it again. */
const take = (w: World, i: number) => {
  const p = part(w, [...NAMES, "lid"][i - 1]);
  for (let n = 0; n < 8 && b(w).x.held !== i; n++) stay(w, () => p.pos, 1, GRAB, () => b(w).x.held === i);
  assert.equal(b(w).x.held, i, `takes ${i}`);
};
const cover = (w: World, i: number) => {
  for (let n = 0; n < 4 && b(w).x[`v${i}`] !== 2; n++) { take(w, i); stay(w, () => VENTS[i - 1], 0.5, undefined, () => b(w).x[`v${i}`] === 2); }
  assert.equal(b(w).x[`v${i}`], 2);
};
const sits = (w: World) => { run(w, 20, () => { put(active(w), 0, 17); return {}; }, () => b(w).act === "sit"); assert.equal(b(w).act, "sit"); };

test("the waves: 16 to 30 bad guys, never more than eight at once, and vents to play with", () => {
  const { waves, idea } = dimsum[0];
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30);
  assert.ok(waves.every((v) => v.length <= 8));
  assert.ok(idea);
});

test("in the waves the steam of one vent lifts everybody around it, and they come down dizzy", () => {
  const [x, , z] = VENTS[2];
  const w = stage(x, z + 1, { world: "dimsum" }), near = [-2, 2].map((n) => crook(w, "sneak", x + n, z)), far = crook(w, "sneak", x + 9, z);
  let high = 0;
  run(w, 2, GRAB, () => { high = Math.max(high, ...near.map((u) => u.pos[1])); return false; });
  assert.ok(high > 1.5, `${high}`);
  assert.deepEqual(near.map((u) => u.act), ["dizzy", "dizzy"]);
  assert.ok(near.every((u) => u.pos[1] === 0));
  assert.notEqual(far.act, "dizzy");
  run(w, 8);
  assert.equal(w.state.idea!.parts[2].act, "ready");
});

test("the show teaches: he sits in the steamer, gets the lid and floats, and nobody is hurt", () => {
  const w = createWorld(setup({ world: "dimsum", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const what: string[] = [];
  let seconds = 0;
  while (w.state.phase !== "boss") {
    step(w, input({ action: seconds % 0.5 < 0.05, grab: seconds % 0.7 < 0.05 }));
    seconds += 1 / 60;
    if (w.state.phase === "bossIntro") for (const e of w.state.events) if (e.type === "boss") what.push(e.what);
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
  }
  assert.ok(["rise", "land", "shy", "hop", "seat", "lid", "squeak", "sag"].every((e) => what.includes(e)), what.join());
  assert.equal(b(w).x.left, 3);
  assert.deepEqual([b(w).x.v1, b(w).x.v2, b(w).x.v3, b(w).x.held], [1, 0, 0, 0]);
  assert.equal(part(w, "fish").act, "lies");
});

test("the whole trick: basket, vent, lid, he floats, kick", () => {
  const w = start(1);
  assert.equal(w.state.hint, "get-fish");
  // The lid goes on last. Before that nobody can take it.
  stay(w, () => part(w, "lid").pos, 0.8, GRAB);
  assert.equal(b(w).x.held, 0);
  take(w, 1);
  run(w, 0.1);
  assert.equal(w.state.hint, "put-fish");
  cover(w, 1);
  sits(w);
  assert.equal(b(w).x.seat, 1);
  assert.equal(w.state.hint, "get-lid");
  take(w, 4);
  run(w, 0.1);
  assert.equal(w.state.hint, "lid");
  stay(w, () => [b(w).pos[0], 0, b(w).pos[2] + 2.2], 2, undefined, () => b(w).act === "steam");
  assert.equal(b(w).act, "steam");
  run(w, 3, () => ({}), () => b(w).act === "float");
  run(w, 1);
  assert.ok(b(w).pos[1] > 1);
  put(active(w), b(w).pos[0], b(w).pos[2] + 5);
  active(w).heading = 0;
  const log = run(w, 2, (t) => ({ action: t > 0.2 && t < 0.3 }), () => b(w).act === "zoom");
  assert.equal(said(log, "hurt"), 1);
  assert.equal(b(w).x.left, 2);
  run(w, 5, () => ({}), () => b(w).act === "still");
  assert.deepEqual([b(w).x.v1, b(w).x.v2, b(w).x.v3], [1, 1, 0]);
});

test("kicks sink into the dough before he floats", () => {
  const w = start(1);
  put(active(w), b(w).pos[0], b(w).pos[2] + 5);
  active(w).heading = 0;
  const log = run(w, 1.2, (t) => ({ action: t > 0.2 && t < 0.3 }));
  assert.ok(said(log, "pat") >= 1);
  assert.equal(b(w).x.left, 3);
});

test("on the wrong vent the steam only lifts the basket a little, and the sign goes on naming the right one", () => {
  const w = start(2);
  take(w, 1);
  const log = stay(w, () => VENTS[1], 0.6);
  assert.equal(said(log, "wrong"), 1);
  assert.equal(b(w).x.held, 1);
  assert.equal(b(w).x.v2, 1);
  assert.equal(w.state.hint, "put-fish");
  assert.deepEqual([w.state.hintAt![0], w.state.hintAt![2]], [VENTS[0][0], VENTS[0][2]]);
});

test("the sign always names the thing that he has, or the nearest one that is missing", () => {
  const w = start(3);
  for (const i of [3, 1, 2]) {
    const at = part(w, NAMES[i - 1]).pos;
    assert.equal(sign(w, () => at), `get-${NAMES[i - 1]}`);
    take(w, i);
    assert.equal(sign(w, () => at), `put-${NAMES[i - 1]}`);
    cover(w, i);
  }
  sits(w);
  assert.equal(w.state.hint, "get-lid");
});

test("in the last round he hops away from the lid twice, then he holds still for it", () => {
  const w = start(3);
  for (const i of [1, 2, 3]) cover(w, i);
  sits(w);
  take(w, 4);
  const beside = () => [b(w).pos[0] * 0.7, 0, b(w).pos[2] * 0.7];
  const log = stay(w, beside, 12, undefined, () => b(w).act === "steam");
  assert.equal(said(log, "away"), 2);
  assert.equal(b(w).act, "steam");
});

test("whoever is hit drops the basket, and it lies there to be taken again", () => {
  const w = start(1);
  take(w, 1);
  const log = run(w, 25, () => { if (["idle", "move"].includes(active(w).act)) put(active(w), 2, 9); return {}; }, () => !b(w).x.held);
  assert.equal(said(log, "lost"), 1);
  assert.equal(part(w, "fish").act, "lies");
});

test("the lane lies on the ground for at least 1.2 seconds before he rolls, and he never leaves it", () => {
  const w = start(1);
  let least = 9, born = -1, rolls = 0;
  run(w, 40, () => { put(active(w), 3, 10); return {}; }, () => {
    if (b(w).act === "wind" && born < 0) born = w.state.time;
    if (b(w).act === "roll" && born >= 0) { least = Math.min(least, w.state.time - born); born = -1; rolls++; }
    if (b(w).act === "roll") {
      const s = w.state.warnings[0].shape;
      assert.ok(s.kind === "line" && s.w >= R * 2, "the lane is as wide as he is");
    }
    return false;
  });
  assert.ok(rolls >= 2);
  assert.ok(least >= 1.2, `${least}`);
});

test("after twenty seconds without progress the partner brings what is missing", () => {
  const w = start(1);
  let when = 0;
  const t0 = w.state.time;
  const log = run(w, 45, (t) => { put(active(w), 0, 17); return { move: [Math.sin(t * 3), 0] }; }, () => { if (b(w).x.held) when = w.state.time - t0; return b(w).x.held > 0; });
  assert.equal(said(log, "teach"), 1);
  assert.equal(b(w).x.held, 1);
  assert.ok(when > 15 && when < 40, `${when}`);
});

test("everybody finds the trick, and nobody wins without it", () => {
  for (const who of ["beginner", "slow", "average", "planner"]) for (const seed of [1, 2]) {
    assert.equal(play(setup({ world: "dimsum", pals: 42, seed, from: { wave: 3, bossStage: 1 } }), who, 420).end, "won", `${who} ${seed}`);
  }
  for (const who of ["none", "masher", "tapper", "holder", "circler"]) {
    assert.notEqual(play(setup({ world: "dimsum", pals: 42, seed: 3, from: { wave: 3, bossStage: 1 } }), who, 240).end, "won", who);
  }
});

test("his power: a cloud lifts up to three, and nobody far away", () => {
  const w = stage(0, 12, { world: "dimsum", team: ["bao", "sprinkle"] } as object);
  const me = active(w);
  assert.equal(me.kind, "bao");
  const row = [[0, 7], [1.4, 6.4], [-1.4, 6.4]].map(([x, z]) => crook(w, "sneak", x, z)), far = crook(w, "sneak", 14, -9);
  me.heading = 0;
  run(w, 0.1);
  assert.ok(w.state.target);
  usePower(w, me);
  let high = 0;
  run(w, 2.2, () => ({}), () => { high = Math.max(high, ...row.map((u) => u.pos[1])); return false; });
  assert.ok(high > 1.8, `${high}`);
  assert.ok(row.filter((u) => u.act === "dizzy").length >= 2, row.map((u) => u.act).join());
  assert.notEqual(far.act, "dizzy");
});
