import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { dirX, wrap } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { tenpin as bowling } from "../src/sim/powers/tenpin.ts";
import { flatDist, type World } from "../src/sim/world.ts";
import { tenpin as signs } from "../src/ui/bosses/tenpin.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "bowlingalley" as const, seed: 13, pals: 3 };
const boss = (w: World) => w.state.boss!;
const ball = (w: World) => boss(w).parts!.find(p => p.id === "ball")!;
const guide = (w: World) => boss(w).parts!.find(p => p.id === "guide")!;
const parts = (w: World, id: string) => boss(w).parts!.filter(p => p.id === id);
const event = (w: World, what: string) => w.state.events.some(e => e.type === "boss" && e.what === what);
const said = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(bossStage: 1 | 2 | 3, losses = 0, seed = LEVEL.seed, pals = LEVEL.pals): World {
  const w = createWorld(setup({ ...LEVEL, seed, pals, losses, from: { wave: 3, bossStage } }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3, near = .19): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2], d = Math.hypot(x, z);
  if (d < near) return {};
  const s = Math.min(1, d / .80);
  return { move: [s * x / d, -s * z / d] };
}

function reach(w: World, p: V3): void {
  const arrived = () => flatDist(active(w).pos, p) <= .36;
  run(w, 8, () => toward(w, p), arrived);
  assert.ok(arrived(), `could not reach ${p}`);
}

function take(w: World): void {
  reach(w, ball(w).pos);
  step(w, input());
  step(w, input({ grab: true }));
  assert.equal(boss(w).act, "approach");
}

function approach(w: World): void {
  take(w);
  const ready = () => guide(w).act === "release";
  run(w, 4, () => ({ ...toward(w, guide(w).pos), grab: true }), ready);
  assert.ok(ready(), `stride ${boss(w).x.stride}`);
}

function roll(w: World): void {
  approach(w);
  step(w, input());
  assert.equal(boss(w).act, "roll");
  assert.equal(ball(w).pos[1], .59);
}

test("the safe demonstration shows a real roll and bank without awarding pins", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 12, () => {
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) assert.equal(boss(w).x.down, 0);
    return {};
  }, () => w.state.phase === "boss");
  for (const what of ["lift", "roll", "bank", "pin"]) assert.ok(said(log, what), what);
  assert.equal(boss(w).x.down, 0);
  assert.equal(boss(w).x.shots, 0);
  assert.equal(parts(w, "pin").length, 9);
  assert.equal(parts(w, "nest").length, 9);
  assert.ok(parts(w, "pin").every(p => p.pos[1] === 0 && p.act !== "down"));
});

test("lifting and letting go without an approach returns the ball without a roll", () => {
  const w = start(1), b = boss(w), rack = [...ball(w).pos];
  take(w);
  run(w, .68, { grab: true });
  assert.ok(b.x.stride < .5);
  assert.equal(ball(w).act, "held");
  assert.equal(guide(w).act, "ready");
  step(w, input());
  assert.ok(event(w, "miss"));
  assert.equal(b.act, "ready");
  assert.equal(b.x.shots, 0);
  assert.deepEqual(ball(w).pos, rack);
});

test("the preview shows the first bank and the actual contact reverses the sideways motion", () => {
  const w = start(1), b = boss(w);
  approach(w);
  const [origin, backboard, after] = parts(w, "aim");
  assert.ok(origin.pos[0] > backboard.pos[0] && after.pos[0] > backboard.pos[0]);
  assert.ok(Math.abs(backboard.pos[0] + 3.58) < .04);
  assert.equal(b.x.down, 0);
  step(w, input());
  assert.ok(dirX(ball(w).heading) < 0 && event(w, "roll"));
  run(w, 1.5, {}, () => event(w, "bank"));
  assert.equal(b.x.bank, 1);
  assert.equal(b.x.down, 0);
  assert.ok(dirX(ball(w).heading) > 0);
  assert.ok(Math.abs(ball(w).pos[0] + 3.58) < .24);
  const knocks = run(w, 2.9, {}, () => b.stage === 2);
  assert.ok(said(knocks, "pin"));
  assert.equal(b.stage, 2);
  assert.equal(b.x.down, 3);
  assert.ok(parts(w, "pin").slice(0, 3).every(p => p.act === "down"));
});

test("a sideways final stride changes the launch instead of snapping to the marked route", () => {
  const w = start(1), b = boss(w);
  approach(w);
  run(w, .29, { move: [1, 0], grab: true });
  const final = b.x.trace;
  assert.ok(dirX(final) > .62, `final heading ${final}`);
  step(w, input());
  assert.equal(b.act, "roll");
  assert.ok(Math.abs(wrap(ball(w).heading - final)) < .08);
});

test("the oil lane hooks around the divider before new pins can fall", () => {
  const w = start(2), b = boss(w);
  assert.equal(b.x.down, 3);
  roll(w);
  const launchX = ball(w).pos[0], launchHeading = ball(w).heading;
  run(w, 1.7, {}, () => event(w, "curve"));
  assert.ok(b.x.curve > 0 && b.x.bank === 0);
  assert.ok(Math.abs(wrap(ball(w).heading - launchHeading)) > .22);
  assert.ok(ball(w).pos[0] < -.82 && ball(w).pos[0] > launchX + .6);
  assert.equal(b.x.down, 3);
  run(w, 3.3, {}, () => b.stage === 3);
  assert.equal(b.x.down, 6);
  assert.equal(b.stage, 3);
});

test("a missed spare does not reset pins that already tumbled into their nests", () => {
  const w = createWorld(setup({ ...LEVEL, seed: 4, pals: 42, from: { wave: 3, bossStage: 1 } })), s = w.state;
  const player = PLAYERS.beginner(4), camera = createCamera();
  const spare = () => s.phase === "boss" && s.boss?.x.shots === 1 && s.boss.act === "ready";
  for (let i = 0; i < 60 * 22 && !spare(); i++) step(w, player(s, camera(s)));
  assert.ok(spare());
  const b = boss(w);
  assert.equal(b.act, "ready");
  assert.equal(b.x.shots, 1);
  assert.ok(b.x.down > 0 && b.x.down < 3);
  const downBefore = parts(w, "pin").map(p => p.act === "down");
  take(w);
  step(w, input());
  assert.ok(event(w, "miss"));
  assert.deepEqual(parts(w, "pin").map(p => p.act === "down"), downBefore);
});

test("the split reaches Mama after a real roll and the usual catch stays with the player", () => {
  const w = start(3, 3), b = boss(w), s = w.state;
  const player = PLAYERS.planner(13), camera = createCamera(), seen = new Set<string>();
  assert.equal(b.x.down, 6);
  for (let i = 0; i < 60 * 24 && b.act !== "dizzy"; i++) {
    step(w, player(s, camera(s)));
    for (const e of s.events) if (e.type === "boss") seen.add(e.what);
  }
  assert.equal(b.act, "dizzy");
  for (const what of ["split", "mama", "clear", "full"]) assert.ok(seen.has(what), what);
  assert.equal(b.x.down, 9);
  assert.ok(parts(w, "pin").every(p => p.act === "down"));
  put(active(w), b.pos[0], b.pos[2] + .65);
  step(w, input());
  step(w, input({ grab: true }));
  assert.equal(b.act, "carried");
});

test("a practice ball needs a hero to start it and physically rolls into a crook", () => {
  const w = stage(0, 12, LEVEL), p = w.state.idea!.parts!.find(q => q.id === "ball")!;
  const foe = crook(w, "sneak", p.pos[0], p.pos[2] - 2.69);
  const z = p.pos[2];
  run(w, 1.48, () => { put(foe, p.pos[0], z - 2.69); return {}; });
  assert.equal(p.act, "ready");
  put(active(w), p.pos[0] + .8, z);
  step(w, input());
  assert.equal(p.act, "roll");
  assert.equal(p.pos[1], .59);
  run(w, .36, () => { put(foe, p.pos[0], z - 2.69); return {}; }, () => foe.act === "dizzy");
  assert.ok(p.pos[2] < z - 1.4);
  assert.equal(foe.act, "dizzy");
  assert.equal(w.state.idea!.x.caught, 1);
});

test("the hero uses one physical bowling ball to reach a row", () => {
  const w = stage(0, 14, { ...LEVEL, team: ["tenpin", "lamine"] });
  const a = active(w);
  const points = [10.9, 7.96, 5.34], targets = points.map(z => crook(w, "sneak", 0, z));
  const use = { by: a.id, kind: "tenpin" as const, shots: 0, hits: 0 };
  bowling.start(w, a, use, targets[0]);
  assert.equal(use.shots, 1);
  assert.equal(w.state.powers![0].pos[1], .59);
  run(w, 1.08, () => {
    targets.forEach((c, i) => put(c, 0, points[i]));
    return {};
  });
  assert.equal(use.hits, 3);
  assert.ok(targets.every(c => c.act === "dizzy"));
});

test("the lane marks let a player finish without text or its pointer", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const s = ((seed - 1) % 3 + 1) as 1 | 2 | 3;
    const w = createWorld(setup({ ...LEVEL, seed, pals: seed + 9, from: { wave: 3, bossStage: s } }));
    const camera = createCamera(), player = PLAYERS[seed % 2 ? "beginner" : "planner"](seed);
    for (let i = 0; i < 60 * 72 && w.state.phase !== "won"; i++) {
      const visible = { ...w.state, hint: null, hintAt: null };
      step(w, player(visible, camera(visible)));
    }
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${s}, act ${boss(w).act}`);
  }
});

test("bowling signs use at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
