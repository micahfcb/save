import assert from "node:assert/strict";
import { test } from "node:test";
import { HOVER, type Input, type V3 } from "../src/contract.ts";
import { CHANNEL, SLIP, STOPPER, TAPS } from "../src/sim/bosses/admiral.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { admiral as fleet } from "../src/sim/powers/admiral.ts";
import { flatDist, partnerOf, type World } from "../src/sim/world.ts";
import { admiral as signs } from "../src/ui/bosses/admiral.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "ducktub" as const, seed: 13, pals: 3 };
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find(p => p.id === id)!;
const event = (w: World, what: string) => w.state.events.some(e => e.type === "boss" && e.what === what);

function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ ...LEVEL, losses, from: { wave: 3, bossStage } }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2], d = Math.hypot(x, z);
  if (d < .20) return {};
  const s = Math.min(1, d / .88);
  return { move: [s * x / d, -s * z / d] };
}

function approach(w: World, p: V3): void {
  const arrived = () => flatDist(active(w).pos, p) <= .34;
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
    const target = part(w, "guide");
    const hold = ["boat", "plug"].some(id => part(w, id).act === "held");
    const press = !w.held.grab && w.state.grabs === "grab" && ["taps", "sail", "plug"].includes(b.act);
    const move = target.act === "off" ? {} : toward(w, target.pos);
    return { ...move, grab: hold || press };
  }, done);
  assert.ok(done(), `stage ${b.stage}, act ${b.act}, tap ${b.x.taps}, gate ${b.x.gate}`);
}

test("the partner opens a valve in the demo, and the live bath starts empty", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  let shown = false;
  const demo = run(w, 11, () => {
    const b = w.state.boss;
    if (b?.x.demo && b.x.taps > 0) {
      assert.equal(b.stage, 1);
      if (event(w, "tap")) assert.ok(flatDist(part(w, "tap").pos, partnerOf(w)!.pos) < 2);
      shown ||= b.x.water > .15;
    }
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.ok(shown && demo.all.some(({ e }) => e.type === "boss" && e.what === "tap"));
  assert.equal(boss(w).x.water, 0);
  assert.ok(boss(w).parts!.slice(0, 2).every(p => p.act === "ready"));
});

test("matching the valves raises the player, boat and ducklings on the same real water level", () => {
  const w = start(1), b = boss(w);
  approach(w, TAPS[1]);
  grab(w);
  assert.ok(event(w, "miss"));
  assert.equal(b.x.taps, 0);
  assert.equal(b.x.water, 0);
  approach(w, TAPS[0]);
  grab(w);
  assert.equal(b.parts![0].act, "open");
  assert.equal(b.parts![1].act, "ready");
  assert.ok(b.x.water > 0 && b.x.water < .10);
  run(w, 1.2);
  assert.equal(b.x.water, .53);
  assert.equal(part(w, "boat").pos[1], .53 * 1.18);
  approach(w, TAPS[1]);
  grab(w);
  assert.equal(b.act, "fill");
  assert.equal(b.stage, 1);
  guide(w, () => b.act === "sail");
  assert.equal(b.stage, 2);
  assert.equal(b.x.water, 1);
  approach(w, SLIP);
  run(w, .31);
  assert.ok(Math.abs(active(w).pos[1] - HOVER - 1.18) < .08, "hero floats under the mast");
  assert.ok(b.parts!.filter(p => p.id === "duck").every(p => p.act === "float" && p.pos[1] > 1.10));
  approach(w, [0, 0, 10.5]);
  run(w, .4);
  assert.equal(active(w).pos[1], HOVER, "the deck beyond the bath stays at standard height");
});

test("another boss keeps the established floor height", () => {
  const w = createWorld(setup({ world: "painting", from: { wave: 3, bossStage: 1 } }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  const a = active(w);
  a.pos[1] = HOVER + 1.18;
  run(w, .4);
  assert.equal(a.pos[1], HOVER);
});

test("walking does not move the boat, and releasing it keeps the finished first gate", () => {
  const w = start(2), b = boss(w), sloop = part(w, "boat");
  approach(w, sloop.pos);
  approach(w, CHANNEL[0]);
  assert.deepEqual(sloop.pos, [SLIP[0], 1.18, SLIP[2]]);
  assert.equal(b.x.gate, 0);
  guide(w, () => b.x.gate === 1);
  assert.equal(sloop.act, "held");
  const parked = [...sloop.pos];
  step(w, input());
  assert.equal(sloop.act, "ready");
  approach(w, CHANNEL[1]);
  assert.deepEqual(sloop.pos, parked);
  assert.equal(b.x.gate, 1);
  guide(w, () => b.stage === 3);
  assert.equal(b.x.gate, 2);
});

test("the late channel moves and a trip to the stopper cannot skip it", () => {
  const w = start(3), b = boss(w);
  const soft = b.parts!.find(p => p.act === "foam")!;
  assert.ok(soft);
  const initial = [...soft.pos] as V3;
  run(w, .9);
  assert.ok(flatDist(initial, soft.pos) > .21);
  assert.equal(b.x.gate, 2);
  approach(w, STOPPER);
  grab(w);
  assert.equal(b.act, "sail");
  assert.equal(b.x.water, 1);
  guide(w, () => b.act === "plug");
  assert.equal(b.x.gate, CHANNEL.length);
  assert.equal(part(w, "boat").act, "moored");
});

test("the sloop slides around a foam bank and keeps earlier gates", () => {
  const w = start(3), b = boss(w), sloop = part(w, "boat");
  const bank = b.parts!.find(p => p.act === "foam")!;
  guide(w, () => sloop.act === "held");
  run(w, .9, () => ({ ...toward(w, bank.pos), grab: true }));
  const gap = flatDist(sloop.pos, bank.pos);
  assert.ok(gap > .72 && gap < 1.26, `sloop reached foam with a ${gap} m gap`);
  assert.equal(b.x.gate, 2);
  guide(w, () => b.act === "plug");
});

test("the stopper rises only when dragged and an early release does not drain or undo the gates", () => {
  const w = start(3), b = boss(w);
  guide(w, () => b.act === "plug");
  approach(w, STOPPER);
  run(w, .27);
  grab(w);
  assert.equal(b.act, "pull");
  const p = part(w, "plug"), startY = p.pos[1];
  run(w, .6, { grab: true });
  assert.equal(p.pos[1], startY);
  run(w, .14, () => ({ ...toward(w, part(w, "guide").pos), grab: true }));
  assert.ok(p.pos[1] > startY + .04 && b.x.pull < .90);
  step(w, input());
  assert.equal(b.act, "plug");
  assert.equal(b.x.gate, CHANNEL.length);
  assert.equal(b.x.water, 1);
  run(w, .7);
  assert.equal(p.pos[1], startY);
  guide(w, () => b.act === "drain");
  assert.equal(p.act, "open");
});

test("the whirl carries ducklings around and down before the usual catch", () => {
  const w = start(3), b = boss(w);
  guide(w, () => b.act === "drain");
  const duck = b.parts!.find(p => p.id === "duck")!, begin = [...duck.pos] as V3;
  run(w, .72);
  assert.ok(b.x.water < .80 && b.x.water > .58);
  assert.ok(flatDist(duck.pos, begin) > .5 && duck.pos[1] < begin[1]);
  assert.ok(flatDist(duck.pos, STOPPER) < flatDist(begin, STOPPER) + 1.2);
  assert.equal(part(w, "boat").pos[1], b.x.water * 1.18);
  assert.equal(b.solid, 0);
  run(w, 6, {}, () => b.act === "dizzy");
  assert.equal(b.x.water, 0);
  assert.equal(b.act, "dizzy");
  assert.ok(b.parts!.filter(p => p.id === "duck").every(p => p.act === "off"));
  assert.ok(b.size <= .47 + 1e-7);
  put(active(w), b.pos[0], b.pos[2] + .69);
  grab(w);
  assert.equal(b.act, "carried");
});

test("checkpoint three preserves the tide and the first two foam gates", () => {
  const w = start(3, 3), b = boss(w);
  assert.equal(b.x.taps, 2);
  assert.equal(b.x.gate, 2);
  assert.equal(b.x.water, 1);
  assert.deepEqual(part(w, "boat").pos, [CHANNEL[1][0], 1.18, CHANNEL[1][2]]);
  guide(w, () => b.act === "drain");
});

test("the wave valves send real ducklings and need the hero's touch", () => {
  const w = stage(0, 12, LEVEL), p = w.state.idea!.parts![0];
  const follower = crook(w, "sneak", p.pos[0], p.pos[2]);
  run(w, 1.4, () => { put(follower, p.pos[0], p.pos[2]); return {}; });
  assert.equal(p.act, "ready");
  assert.ok(w.state.idea!.parts!.filter(q => q.id === "duck").every(q => q.act === "off"));
  put(active(w), p.pos[0] + .7, p.pos[2]);
  put(follower, p.pos[0] + .21, p.pos[2] - .49);
  step(w, input());
  assert.equal(p.act, "open");
  assert.equal(follower.act, "dizzy");
  assert.equal(w.state.idea!.x.caught, 1);
  assert.ok(event(w, "caught"));
});

test("one fleet sends seven separate ducklings, each able to reach a crook", () => {
  const w = stage(0, 10, { ...LEVEL, team: ["admiral", "lamine"] });
  const a = active(w);
  const points: V3[] = Array.from({ length: 7 }, (_, i) => [(i - 3) * 1.37, 0, 3 + .34 * (i % 2)]);
  const targets = points.map(p => crook(w, "sneak", p[0], p[2]));
  const use = { by: a.id, kind: "admiral" as const, hits: 0, shots: 0 };
  fleet.start(w, a, use, targets[3]);
  assert.equal(use.shots, 7);
  assert.ok(w.state.powers!.every(p => p.act === "wake"));
  run(w, .9, () => {
    targets.forEach((c, i) => put(c, points[i][0], points[i][2]));
    return {};
  });
  assert.equal(use.hits, 7);
  assert.ok(targets.every(c => c.act === "dizzy"));
});

test("visible marks and the standard controls suffice without hint text", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const s = ((seed - 1) % 3 + 1) as 1 | 2 | 3;
    const w = createWorld(setup({ ...LEVEL, seed, pals: 9 + seed, from: { wave: 3, bossStage: s } }));
    const camera = createCamera(), player = PLAYERS[seed % 2 ? "beginner" : "planner"](seed);
    const seen = new Set<string>();
    for (let i = 0; i < 60 * 60 && w.state.phase !== "won"; i++) {
      const visible = { ...w.state, hint: null, hintAt: null };
      const k = player(visible, camera(visible));
      step(w, k);
      for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
    }
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${s}, saw ${[...seen]}`);
    assert.ok(seen.has("drain") && seen.has("end"));
  }
});

test("Admiral Quack hint lines have at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
