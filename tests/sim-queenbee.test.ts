import assert from "node:assert/strict";
import { test } from "node:test";
import type { LevelSetup } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { active, partnerOf, setAct, type World } from "../src/sim/world.ts";
import { crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3, more: Partial<LevelSetup> = {}) =>
  createWorld(setup({ world: "honeyhive", pals: 5, from: { wave: 3, bossStage }, ...more }));
const boss = (w: World) => w.state.boss!;
const cell = (w: World, i: number) => boss(w).parts![i];
const indexOf = (w: World, act: string) => boss(w).parts!.findIndex((p) => p.act === act);
const events = (log: Log) => log.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);

function start(n: 1 | 2 | 3, more: Partial<LevelSetup> = {}): World {
  const w = make(n, more);
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function stepOn(w: World, i: number): void {
  const p = cell(w, i).pos;
  if (boss(w).x.foot === i) {
    put(active(w), 0, 10);
    step(w, input());
  }
  put(active(w), p[0], p[2]);
  step(w, input({ move: [0.52, 0] }));
}

function seedSwipe(w: World): number {
  stepOn(w, indexOf(w, "target"));
  stepOn(w, indexOf(w, "target"));
  stepOn(w, indexOf(w, "target"));
  const b = boss(w);
  b.x.cool = 0;
  step(w, input());
  assert.equal(b.act, "strike");
  assert.equal(cell(w, b.x.swipe).act, "filled");
  assert.equal(w.state.hint, "bee-guard");
  assert.ok(w.state.events.some((e) => e.type === "boss" && e.what === "warn"));
  assert.ok(b.dur >= 1.75);
  return b.x.swipe;
}

test("the intro partner really paints and guards one tile, then the player's picture starts empty", () => {
  const w = make(1), show = new Set<string>();
  let painted = false, warned = false;
  for (let frame = 0; frame < 900 && w.state.phase !== "boss"; frame++) {
    step(w, input());
    if (w.state.phase !== "bossIntro") continue;
    const b = boss(w);
    assert.equal(b.stage, 1);
    assert.equal(b.x.filled, 0);
    if (b.x.demo) assert.equal(b.x.actor, partnerOf(w)?.id);
    if (b.parts!.some((p) => p.act === "filled")) painted = true;
    if (b.x.swipe >= 0) warned = true;
    for (const e of w.state.events) if (e.type === "boss") show.add(e.what);
  }
  assert.equal(w.state.phase, "boss");
  assert.ok(painted && warned);
  for (const e of ["fill", "warn", "block"]) assert.ok(show.has(e), [...show].join(", "));
  assert.equal(boss(w).x.filled, 0);
  assert.equal(indexOf(w, "filled"), -1);
  assert.equal(boss(w).parts?.length, 19);
  assert.equal(boss(w).x.total, 7);
});

test("real hex interiors paint a persistent trail and an off-pattern cell does not count", () => {
  const w = start(2);
  const b = boss(w), tip = cell(w, indexOf(w, "target"));
  assert.equal(b.x.total, 9);
  put(active(w), tip.pos[0], tip.pos[2] - 1.8);
  step(w, input());
  assert.equal(b.x.filled, 0);
  put(active(w), tip.pos[0], tip.pos[2] - 1.53);
  step(w, input());
  assert.equal(tip.act, "filled");
  assert.equal(b.x.filled, 1);
  stepOn(w, indexOf(w, "blank"));
  assert.equal(b.x.filled, 1);
  stepOn(w, indexOf(w, "target"));
  stepOn(w, indexOf(w, "target"));
  assert.equal(b.x.filled, 3);
  assert.equal(tip.act, "filled");
});

test("standing on the warned cell at contact blocks the newspaper", () => {
  const w = start(1), b = boss(w);
  const threatened = seedSwipe(w);
  const hearts = active(w).hearts;
  stepOn(w, threatened);
  const log = run(w, 4, {}, () => b.act === "walk");
  assert.ok(events(log).includes("block"));
  assert.equal(b.x.blocks, 1);
  assert.equal(b.x.swipe, -1);
  assert.equal(b.x.filled, 3);
  assert.equal(cell(w, threatened).act, "filled");
  assert.equal(active(w).hearts, hearts);
});

test("a missed block removes only one cell and the child can paint it back", () => {
  const w = start(1), b = boss(w);
  const threatened = seedSwipe(w);
  const hearts = active(w).hearts;
  const log = run(w, 4, {}, () => b.act === "walk");
  assert.ok(events(log).includes("wipe"));
  assert.equal(b.x.filled, 2);
  assert.equal(cell(w, threatened).act, "target");
  assert.equal(active(w).hearts, hearts);
  stepOn(w, threatened);
  assert.equal(b.x.filled, 3);
  assert.equal(cell(w, threatened).act, "filled");
});

test("completing each picture really sticks the queen before the last normal capture", () => {
  const w = start(1), b = boss(w);
  for (const [n, count] of [[1, 7], [2, 9], [3, 12]]) {
    assert.equal(b.stage, n);
    assert.equal(b.x.total, count);
    const targets = b.parts!.flatMap((p, i) => p.act === "target" ? [i] : []);
    targets.forEach((i) => stepOn(w, i));
    assert.equal(b.act, "stuck");
    assert.equal(b.x.filled, count);
    assert.equal(b.parts!.filter((p) => p.act === "complete").length, count);
    const held = run(w, 4, {}, () => !!b.x.inHoney);
    assert.ok(events(held).includes("stuck"));
    const last = cell(w, targets.at(-1)!).pos;
    assert.ok(Math.hypot(b.pos[0] - last[0], b.pos[2] - last[2]) < 0.56);
    run(w, 2, {}, () => b.stage > n || b.act === "dizzy");
  }
  assert.equal(b.act, "dizzy");
  assert.equal(w.state.phase, "boss");
  put(active(w), b.pos[0], b.pos[2] + 0.7);
  run(w, 0.8, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("an ongoing newspaper swipe cannot erase a picture the player finishes first", () => {
  const w = start(1), b = boss(w);
  seedSwipe(w);
  const targets = b.parts!.flatMap((p, i) => p.act === "target" ? [i] : []);
  targets.forEach((i) => stepOn(w, i));
  assert.equal(b.x.swipe, -1);
  assert.equal(b.act, "stuck");
  assert.equal(b.x.filled, b.x.total);
  assert.ok(!events(run(w, 0.85)).includes("wipe"));
});

test("the partner points at a live lesson without painting or completing it for the child", () => {
  const w = start(3), b = boss(w);
  b.x.due = 0;
  run(w, 0.7, { move: [0.55, 0] }, () => b.x.teach === 1);
  assert.equal(b.x.teach, 1);
  run(w, 2);
  assert.equal(b.x.filled, 0);
  assert.equal(b.x.actor, active(w).id);
  stepOn(w, b.x.next);
  assert.equal(b.x.filled, 1);
  assert.equal(b.x.teach, 0);
});

test("switching to a hero standing on an empty picture cell does not paint it", () => {
  const w = start(1, { team: ["lamine", "sprinkle"] }), b = boss(w);
  const next = partnerOf(w)!;
  const i = indexOf(w, "target"), p = cell(w, i).pos;
  put(next, p[0], p[2]);
  step(w, input({ pick: next.id }));
  assert.equal(active(w).id, next.id);
  assert.equal(b.x.filled, 0);
  stepOn(w, i);
  assert.equal(b.x.filled, 1);
});

test("a second-wave dry patch gets sticky on a hero step, then catches a crossing crook", () => {
  const w = stage(0, 10, { world: "honeyhive", from: { wave: 2 } });
  const patch = w.state.idea!.parts![0];
  assert.equal(patch.id, "honey-cell");
  assert.equal(patch.act, "ready");
  put(active(w), patch.pos[0], patch.pos[2]);
  run(w, 0.1);
  assert.equal(patch.act, "sticky");
  const c = crook(w, "sneak", patch.pos[0], patch.pos[2]);
  const log = run(w, 2, () => {
    put(c, patch.pos[0], patch.pos[2]);
    return {};
  }, () => patch.act === "used");
  assert.ok(events(log).includes("caught"));
  assert.equal(c.act, "dizzy");
  put(c, 14, 9);
  setAct(c, "dizzy", 25);
  run(w, patch.dur + 0.12);
  assert.equal(patch.act, "ready");
});

test("the hero power drops a persistent puddle and catches a crook who enters after landing", () => {
  const w = stage(0, 8, { world: "honeyhive", team: ["queenbee", "sprinkle"] });
  const first = crook(w, "shield", 0, 3), late = crook(w, "sneak", 10, 2);
  setAct(first, "rest", 12);
  setAct(late, "rest", 12);
  run(w, 0.65, (t) => ({ action: t < 0.1 }), () => w.state.powers?.[0]?.act === "puddle");
  const shot = w.state.powers![0];
  assert.equal(shot.act, "puddle");
  assert.equal(shot.r, 2.3);
  assert.equal(shot.pos[1], 0.045);
  assert.equal(first.act, "dizzy");
  assert.notEqual(late.act, "dizzy");
  const [x, y, z] = shot.pos;
  put(late, x + 1.6, z);
  const stepped = run(w, 0.4);
  assert.ok(stepped.all.some(({ e }) => e.type === "power" && e.what === "hit" && e.hits === 2));
  assert.equal(late.act, "dizzy");
  assert.deepEqual(shot.pos, [x, y, z]);
  run(w, 1);
  assert.deepEqual(w.state.powers, []);
});
