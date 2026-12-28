import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { beachPoint, SULTAN_CENTER } from "../src/sim/bosses/sultan.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { sultan as surge } from "../src/sim/powers/sultan.ts";
import { flatDist, type World } from "../src/sim/world.ts";
import { sultan as signs } from "../src/ui/bosses/sultan.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "sandbeach" as const, seed: 7, pals: 3 };
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find(p => p.id === id)!;
const parts = (w: World, id: string) => boss(w).parts!.filter(p => p.id === id);
const said = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(bossStage: 1 | 2 | 3): World {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage } }));
  run(w, 8, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3, near = .25): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2], d = Math.hypot(x, z);
  if (d < near) return {};
  const k = Math.min(1, d / .85);
  return { move: [k * x / d, -k * z / d] };
}

function guide(w: World, until: () => boolean, seconds = 35): ReturnType<typeof run> {
  const log = run(w, seconds, () => {
    const p = part(w, "guide");
    if (p.act === "off") return {};
    return {
      ...toward(w, p.pos),
      grab: p.act === "cut" || (!w.held.grab && w.state.grabs === "grab" && ["bucket", "print", "spade"].includes(p.act)),
    };
  }, until);
  assert.ok(until(), `stage ${boss(w).stage}, act ${boss(w).act}, guide ${part(w, "guide").act}`);
  return log;
}

test("the partner prints a real wall during the demonstration without advancing the round", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 8, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  for (const what of ["bucket", "fill", "print"]) assert.ok(said(log, what), what);
  assert.equal(boss(w).x.walls, 0);
  assert.equal(boss(w).x.rounds, 0);
  assert.equal(part(w, "bucket").act, "stock");
  assert.deepEqual(parts(w, "wall").map(p => p.act), ["mold", "mold", "off"]);
});

test("a wall takes sand from a real bucket and becomes solid only after the flip", () => {
  const w = start(1), b = boss(w), bucket = part(w, "bucket");
  run(w, .6, { action: true, grab: true });
  assert.equal(b.x.tool, 0);
  assert.equal(b.x.walls, 0);
  guide(w, () => b.x.tool === 1);
  assert.equal(bucket.act, "held");
  assert.equal(b.x.load, 0);
  guide(w, () => b.x.load === 1);
  assert.equal(bucket.act, "full");
  guide(w, () => b.act === "print");
  const wall = parts(w, "wall").find(p => p.act === "print")!;
  assert.equal(w.boss!.bulks(w).length, 1);
  run(w, .35);
  assert.equal(wall.act, "print");
  assert.ok(bucket.dur > 0 && b.x.print > 0 && b.x.print < 1);
  run(w, .45);
  assert.equal(wall.act, "built");
  assert.equal(b.x.walls, 1);
  assert.equal(b.x.load, 0);
  assert.equal(w.boss!.bulks(w).length, 2);
});

test("the crab visibly removes one loose pile and preserves a printed wall and carried sand", () => {
  const w = start(2), b = boss(w);
  guide(w, () => b.x.walls === 1);
  const heap = parts(w, "sand")[1];
  put(active(w), heap.pos[0], heap.pos[2]);
  const log = run(w, 2.9, {}, () => b.x.crab === 2);
  assert.ok(said(log, "crab"));
  assert.equal(part(w, "crab").act, "carry");
  assert.equal(parts(w, "sand")[0].act, "empty");
  assert.equal(heap.act, "loose");
  assert.equal(b.x.load, 1);
  assert.equal(part(w, "bucket").act, "full");
  assert.equal(parts(w, "wall").filter(p => p.act === "built").length, 1);
  assert.equal(b.x.rounds, 1);
  guide(w, () => b.act === "dig");
  assert.equal(b.x.walls, 2);
});

test("a held spade cuts the ordered trail, and letting go keeps the completed cut", () => {
  const w = start(1), b = boss(w);
  guide(w, () => b.act === "dig" && b.x.tool === 2);
  const channels = parts(w, "channel");
  run(w, 2, () => toward(w, part(w, "guide").pos));
  assert.equal(b.x.cut, 0);
  assert.ok(channels.every(p => p.act === "trace"));
  guide(w, () => b.x.cut === 2);
  assert.equal(channels[0].act, "cut");
  assert.equal(channels[1].act, "trace");
  run(w, .85, () => toward(w, part(w, "guide").pos));
  assert.equal(b.x.cut, 2);
  assert.equal(part(w, "spade").act, "held");
  guide(w, () => b.act === "shelter");
  assert.ok(channels.every(p => p.act === "cut"));
  assert.equal(part(w, "shelter").act, "ready");
});

test("a visible moving tide hits printed walls, follows the wet channel, and retries an exposed pass", () => {
  const w = start(1), b = boss(w);
  guide(w, () => b.act === "wave");
  const source = part(w, "foam");
  const walls = parts(w, "wall"), lanes = parts(w, "wave"), channels = parts(w, "channel");
  assert.ok(lanes.every(p => p.act === "rush" && p.pos[2] === source.pos[2]));
  put(active(w), 0, .3);
  const failed = run(w, 3, {}, () => b.act === "shelter");
  assert.ok(said(failed, "swept") && said(failed, "return"));
  assert.equal(b.x.rounds, 0);
  assert.equal(b.x.cut, 5);
  assert.equal(walls.filter(p => p.act === "wet").length, 2);
  assert.ok(channels.every(p => p.act === "wet"));
  assert.ok(lanes.every(p => p.act === "off"));

  guide(w, () => b.act === "wave");
  run(w, 1.36);
  assert.equal(b.act, "wave");
  assert.ok(lanes.some(p => p.act === "stop" && Math.abs(p.pos[2] - (walls[0].pos[2] + .58)) < 1e-7));
  assert.ok(lanes[3].pos[0] > .15, "the middle strip follows the chosen bend");
  const passed = run(w, 2, {}, () => b.act === "wash");
  assert.ok(said(passed, "wash"));
  assert.equal(b.x.rounds, 1);
});

test("the third beach faces a different shore and still ends with the usual grab", () => {
  const w = start(3), b = boss(w);
  assert.equal(b.x.sea, Math.PI / 2);
  assert.deepEqual(b.pos, SULTAN_CENTER);
  assert.equal(parts(w, "wall").filter(p => p.act === "mold").length, 3);
  const source = part(w, "foam");
  assert.deepEqual(source.pos, beachPoint(Math.PI / 2, 0, 13.2, .09));
  guide(w, () => b.act === "wave");
  const origin = [...parts(w, "wave")[3].pos] as V3;
  run(w, .34);
  assert.ok(parts(w, "wave")[3].pos[0] > origin[0] + 2);
  guide(w, () => b.act === "dizzy");
  assert.equal(b.x.rounds, 3);
  put(active(w), b.pos[0], b.pos[2] + 1.02);
  step(w, input());
  step(w, input({ grab: true }));
  assert.equal(b.act, "carried");
});

test("the warm-up needs a sand pickup and a stamp, then the breaker trips a crook and stops at the wall", () => {
  const w = stage(0, 11, LEVEL);
  const [sand, bucket, wall, , wave, marker] = w.state.idea!.parts!;
  run(w, 1.42);
  assert.equal(bucket.act, "stock");
  assert.equal(wall.act, "mold");
  assert.equal(marker.act, "fill");
  const fill = run(w, 4, () => toward(w, sand.pos), () => bucket.act === "full");
  assert.ok(said(fill, "fill"));
  assert.equal(sand.act, "empty");

  const print = run(w, 4, () => toward(w, wall.pos), () => wall.act === "built");
  assert.ok(said(print, "print"));
  assert.equal(wave.act, "off");
  const a = crook(w, "sneak", wave.pos[0], wave.pos[2] - 1.62);
  const behind = crook(w, "sneak", wall.pos[0], wall.pos[2] - 2.66);
  const from = [...a.pos] as V3, away = [...behind.pos] as V3;
  const wet = run(w, 3, () => {
    put(a, from[0], from[2]);
    put(behind, away[0], away[2]);
    return {};
  }, () => wave.act === "stop");
  assert.ok(said(wet, "wave") && said(wet, "caught"));
  assert.equal(a.act, "dizzy");
  assert.notEqual(behind.act, "dizzy");
  assert.equal(wall.act, "wet");
  assert.equal(wave.pos[2], wall.pos[2] + .5);
});

test("the hero forms one stationary wall then sends one breaker that catches at most three crooks", () => {
  const w = stage(0, 10, { ...LEVEL, team: ["sultan", "lamine"] }), hero = active(w);
  const pos: V3[] = [[0, 0, 7.45], [0, 0, 5.94], [0, 0, 4.43], [0, 0, 2.92]];
  const targets = pos.map(p => crook(w, "sneak", p[0], p[2]));
  const use = { by: hero.id, kind: "sultan" as const, hits: 0, shots: 0 };
  surge.start(w, hero, use, targets[0]);
  assert.equal(use.shots, 1);
  const shot = w.state.powers![0], original = [...shot.pos] as V3;
  const fixtures = () => {
    targets.forEach((c, i) => put(c, pos[i][0], pos[i][2]));
    return {};
  };
  run(w, .18, fixtures);
  assert.equal(shot.act, "wall");
  assert.equal(shot.pos[1], .12);
  assert.deepEqual(shot.pos, original);
  assert.equal(use.hits, 0);
  run(w, .15, fixtures);
  assert.equal(shot.act, "wave");
  assert.ok(shot.pos[2] < original[2]);
  run(w, .72, fixtures, () => shot.act === "fade");
  assert.equal(shot.act, "fade");
  assert.equal(use.hits, 3);
  assert.ok(targets.slice(0, 3).every(c => c.act === "dizzy"));
  assert.notEqual(targets[3].act, "dizzy");
});

test("the props alone suffice for the boss across all three beach layouts", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const bossStage = ((seed - 1) % 3 + 1) as 1 | 2 | 3;
    const w = createWorld(setup({ ...LEVEL, seed, pals: seed + 9, from: { wave: 3, bossStage } }));
    const camera = createCamera(), player = PLAYERS[seed % 2 ? "beginner" : "planner"](seed);
    for (let i = 0; i < 60 * 105 && w.state.phase !== "won" && w.state.phase !== "lost"; i++) {
      const visible = { ...w.state, hint: null, hintAt: null };
      step(w, player(visible, camera(visible)));
    }
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${bossStage}, act ${boss(w).act}`);
  }
});

test("five blind control patterns cannot clear the puzzle or the whole level, even after losses", () => {
  for (const who of ["none", "masher", "holder", "tapper", "circler"]) {
    for (let seed = 1; seed <= 12; seed++) {
      const losses = seed % 2 ? 0 : 3;
      const bossStage = ((seed - 1) % 3 + 1) as 1 | 2 | 3;
      const sample = setup({ ...LEVEL, seed, losses });
      const full = play(sample, who, 200);
      const checkpoint = play({ ...sample, from: { wave: 3, bossStage } }, who, 200);
      assert.notEqual(full.end, "won", `${who}, full seed ${seed}`);
      assert.notEqual(checkpoint.end, "won", `${who}, checkpoint seed ${seed} stage ${bossStage}`);
    }
  }
});

test("the Sand Sultan hints use at most four words", () => {
  for (const [name, hint] of Object.entries(signs.hints)) assert.ok(hint.line.split(/\s+/).length <= 4, name);
});
