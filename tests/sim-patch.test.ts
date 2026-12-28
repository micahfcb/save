import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { wrap } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { patch as blankets } from "../src/sim/powers/patch.ts";
import { flatDist, type World } from "../src/sim/world.ts";
import { patch as signs } from "../src/ui/bosses/patch.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "quiltland" as const, seed: 13, pals: 3 };
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find(p => p.id === id)!;
const hole = (w: World) => boss(w).parts!.find(p => p.id.startsWith("hole"))!;
const correct = (w: World) => part(w, "swatch" + hole(w).id.slice(-1));
const event = (w: World, what: string) => w.state.events.some(e => e.type === "boss" && e.what === what);

function start(bossStage: 1 | 2 | 3, losses = 0, seed = LEVEL.seed): World {
  const w = createWorld(setup({ ...LEVEL, losses, seed, from: { wave: 3, bossStage } }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3, near = .22): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2], d = Math.hypot(x, z);
  if (d < near) return {};
  const s = Math.min(1, d / .84);
  return { move: [s * x / d, -s * z / d] };
}

function approach(w: World, p: V3): void {
  const arrived = () => flatDist(active(w).pos, p) <= .32;
  run(w, 8, () => toward(w, p), arrived);
  assert.ok(arrived(), `could not reach ${p}`);
}

function grab(w: World): void {
  step(w, input());
  step(w, input({ grab: true }));
}

function guide(w: World, done: () => boolean, seconds = 35): void {
  const b = boss(w);
  run(w, seconds, () => {
    const p = part(w, "guide");
    const move = p.act === "off" ? {} : toward(w, p.pos, .17);
    const held = b.parts!.some(q => q.id.startsWith("swatch") && q.act === "carried");
    const press = !w.held.grab && w.state.grabs === "grab" && flatDist(active(w).pos, p.pos) < 1.12 &&
      (b.act === "pick" || b.act === "pin");
    return { ...move, grab: held || press };
  }, done);
  assert.ok(done(), `stage ${b.stage} act ${b.act} held ${b.x.held} flat ${b.x.flat}`);
}

test("the partner rehearses the lift, pin and first wrinkle without closing a button", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 11, () => {
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) assert.equal(boss(w).x.closed, 0);
    return {};
  }, () => w.state.phase === "boss");
  const events = log.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
  for (const name of ["lift", "place", "pin", "smooth"]) assert.ok(events.includes(name), name);
  assert.equal(w.state.phase, "boss");
  assert.equal(boss(w).act, "pick");
  assert.equal(boss(w).x.flat, 0);
  assert.equal(boss(w).x.closed, 0);
});

test("a wrong swatch can be carried across the quilt but cannot seat in the hole", () => {
  const w = start(1), b = boss(w), wrong = part(w, "swatch1");
  approach(w, wrong.pos);
  grab(w);
  assert.equal(wrong.act, "carried");
  assert.equal(b.x.held, 2);
  run(w, 4, () => ({ ...toward(w, hole(w).pos), grab: true }));
  assert.equal(b.act, "carry");
  assert.ok(flatDist(wrong.pos, hole(w).pos) < .9);
  step(w, input());
  assert.ok(event(w, "miss"));
  assert.equal(wrong.act, "ready");
  assert.equal(hole(w).act, "ready");
  assert.equal(b.x.pinned, 0);
  guide(w, () => b.act === "pin");
  assert.equal(correct(w).act, "pinned");
});

test("a turned swatch tracks the player's motion and needs the aligned approach", () => {
  const w = start(2), b = boss(w), p = correct(w), first = p.heading;
  approach(w, p.pos);
  grab(w);
  assert.equal(b.act, "turn");
  run(w, 3.1, () => ({ ...toward(w, hole(w).pos), grab: true }));
  assert.ok(Math.abs(wrap(p.heading - first)) > .4);
  assert.equal(hole(w).act, "ready");
  assert.equal(b.x.prepared, 0);
  guide(w, () => b.act === "pin");
  assert.equal(p.heading, hole(w).heading);
  assert.deepEqual(p.pos, hole(w).pos);
});

test("the late swap exchanges two actual pieces and leaves the others where they were", () => {
  for (const seed of [11, 12]) {
    const w = start(3, 0, seed), b = boss(w), p = correct(w);
    const other = part(w, "swatch" + b.x.trade);
    const before = atAll(w);
    assert.equal(b.act, "swap");
    run(w, .51);
    assert.ok(p.pos[1] > .48 && other.pos[1] > .48);
    run(w, .65);
    assert.equal(b.act, "pick");
    assert.ok(flatDist(p.pos, before.get(other.id)!) < 1e-7);
    assert.ok(flatDist(other.pos, before.get(p.id)!) < 1e-7);
    for (const q of b.parts!.filter(q => q.id.startsWith("swatch") && q !== p && q !== other))
      assert.deepEqual(q.pos, before.get(q.id));
    assert.equal(hole(w).id, seed % 2 ? "hole3" : "hole2");
  }
});

function atAll(w: World): Map<string, V3> {
  return new Map(boss(w).parts!.filter(p => p.id.startsWith("swatch")).map(p => [p.id, [...p.pos] as V3]));
}

test("seating leaves the pin separate and the wrinkles need physical steps", () => {
  const w = start(1), b = boss(w);
  guide(w, () => b.act === "pin");
  const pin = part(w, "pin");
  assert.equal(pin.act, "ready");
  put(active(w), pin.pos[0], pin.pos[2]);
  run(w, .45, { grab: true });
  assert.equal(b.x.pinned, 0, "the lift button is still held");
  grab(w);
  assert.equal(pin.act, "set");
  assert.equal(b.act, "smooth");
  assert.equal(b.x.flat, 0);
  const folds = b.parts!.filter(p => p.id === "fold");
  put(active(w), folds[0].pos[0], folds[0].pos[2]);
  run(w, .57);
  assert.equal(b.x.flat, 0, "standing in place cannot iron");
  put(active(w), folds[0].pos[0] - .89, folds[0].pos[2]);
  guide(w, () => b.x.flat === 1);
  assert.equal(folds[0].act, "ironed");
  assert.equal(b.x.closed, 0);
});

test("stepping away preserves smoothed folds and the next button shuts only after all", () => {
  const w = start(1), b = boss(w);
  guide(w, () => b.x.flat === 1);
  put(active(w), 6.35, 4.1);
  run(w, 1.3);
  assert.equal(b.x.flat, 1);
  assert.equal(b.parts!.filter(p => p.id === "fold" && p.act === "ironed").length, 1);
  guide(w, () => b.act === "button");
  assert.equal(b.x.flat, 3);
  assert.equal(b.x.closed, 1);
  run(w, 1);
  assert.equal(b.stage, 2);
  assert.equal(b.x.closed, 1);
  assert.equal(b.x.total, 3);
  guide(w, () => b.act === "button");
  assert.equal(b.x.closed, 2);
});

test("the last aligned patch puts Pat to sleep and leaves the player the usual catch", () => {
  const w = start(3, 3), b = boss(w);
  assert.equal(b.x.closed, 2);
  assert.equal(b.x.total, 7);
  guide(w, () => b.act === "sleep");
  assert.equal(b.x.total, 12);
  assert.equal(b.x.closed, 2);
  run(w, 1.5);
  assert.equal(b.act, "dizzy");
  assert.ok(b.size <= .48 + 1e-7);
  put(active(w), b.pos[0], b.pos[2] + .68);
  grab(w);
  assert.equal(b.act, "carried");
});

test("wave cloth only spreads when the hero brushes it, tripping a nearby follower", () => {
  const w = stage(0, 12, LEVEL), p = w.state.idea!.parts!.find(q => q.id === "swatch0")!;
  const foe = crook(w, "sneak", p.pos[0], p.pos[2]);
  run(w, 1.4, () => { put(foe, p.pos[0], p.pos[2]); return {}; });
  assert.equal(p.act, "ready");
  put(active(w), p.pos[0] + .74, p.pos[2]);
  put(foe, p.pos[0], p.pos[2] - .4);
  step(w, input());
  assert.equal(foe.act, "dizzy");
  assert.equal(p.act, "off");
  assert.equal(w.state.idea!.x.caught, 1);
  assert.ok(event(w, "spread") && event(w, "caught"));
});

test("the hero throws three ground blankets that cover separate crooks", () => {
  const w = stage(0, 10, { ...LEVEL, team: ["patch", "lamine"] });
  const a = active(w);
  const points: V3[] = [[-3.24, 0, 5.8], [0, 0, 4.9], [3.22, 0, 5.75]];
  const targets = points.map(p => crook(w, "sneak", p[0], p[2]));
  const use = { by: a.id, kind: "patch" as const, hits: 0, shots: 0 };
  blankets.start(w, a, use, targets[1]);
  assert.equal(use.shots, 3);
  assert.ok(w.state.powers!.every(p => p.act === "throw" && p.pos[1] === 0));
  run(w, .61, () => {
    targets.forEach((c, i) => put(c, points[i][0], points[i][2]));
    return {};
  });
  assert.equal(use.hits, 3);
  assert.ok(w.state.powers!.every(p => p.act === "cover" && p.pos[1] === 0));
  assert.deepEqual(w.state.powers!.map(p => p.units![0]).sort(), targets.map(u => u.id).sort());
});

test("visible patterns, marks and the standard controls suffice without hint text", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const s = ((seed - 1) % 3 + 1) as 1 | 2 | 3;
    const w = createWorld(setup({ ...LEVEL, seed, pals: 9 + seed, from: { wave: 3, bossStage: s } }));
    const camera = createCamera(), player = PLAYERS[seed % 2 ? "beginner" : "planner"](seed);
    for (let i = 0; i < 60 * 65 && w.state.phase !== "won"; i++) {
      const visible = { ...w.state, hint: null, hintAt: null };
      step(w, player(visible, camera(visible)));
    }
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${s}, act ${boss(w).act}`);
  }
});

test("Patchwork Pat hint lines have at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
