import assert from "node:assert/strict";
import { test } from "node:test";
import type { BossId, Input, V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { BOSSES } from "../src/sim/bosses/all.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { emptyframe as doors } from "../src/sim/powers/emptyframe.ts";
import { flatDist, partnerOf, type World } from "../src/sim/world.ts";
import { emptyframe as signs } from "../src/ui/bosses/emptyframe.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "masterpiece" as const, seed: 7, pals: 3 };
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find(p => p.id === id)!;
const parts = (w: World, id: string) => boss(w).parts!.filter(p => p.id === id);
const said = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(bossStage: 1 | 2 | 3, joined?: BossId[]): World {
  const w = createWorld(setup({ ...LEVEL, joined, from: { wave: 3, bossStage } }));
  run(w, 9, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3, near = .23): Partial<Input> {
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
      grab: p.act === "press" || (!w.held.grab && w.state.grabs === "grab" && p.act === "plate"),
    };
  }, until);
  assert.ok(until(), `stage ${boss(w).stage}, act ${boss(w).act}, guide ${part(w, "guide").act}`);
  return log;
}

test("the partner demonstrates by leading the shadow into the lamp without earning the outline", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 9, {}, () => w.state.phase === "boss");
  assert.ok(said(log, "shadow") && said(log, "light"));
  assert.equal(boss(w).x.done, 0);
  assert.equal(boss(w).act, "lure");
  assert.equal(part(w, "shadow").act, "ready");
  assert.equal(part(w, "lamp").act, "ready");
});

test("the lamp needs the moving shadow, and delaying the lure keeps the outline available", () => {
  const w = start(1), b = boss(w), light = part(w, "lamp"), sh = part(w, "shadow");
  const source = [...sh.pos] as V3;
  put(active(w), light.pos[0], light.pos[2]);
  run(w, 2);
  assert.equal(b.x.done, 0);
  assert.equal(sh.act, "ready");
  assert.deepEqual(sh.pos, source);
  guide(w, () => sh.act === "follow");
  run(w, .35, () => toward(w, light.pos));
  assert.ok(flatDist(sh.pos, source) > .20);
  const lit = guide(w, () => light.act === "lit");
  assert.ok(said(lit, "light"));
  assert.equal(b.x.done, 1);
  assert.ok(flatDist(sh.pos, light.pos) <= light.dur);
  guide(w, () => b.act === "rewind");
  assert.equal(b.stage, 2);
});

test("color needs the ordered loop and its physical return to the first mark", () => {
  const w = start(2), b = boss(w), marks = parts(w, "loop");
  const future = marks[3].pos;
  put(active(w), future[0], future[2]);
  run(w, .65, { action: true });
  assert.equal(b.x.loop, 0);
  guide(w, () => b.x.loop === 2);
  const next = part(w, "guide").pos;
  const wrong = marks[4].pos;
  put(active(w), wrong[0], wrong[2]);
  run(w, .92);
  assert.equal(b.x.loop, 2);
  assert.equal(b.x.done, 1);
  assert.deepEqual(part(w, "guide").pos, next);
  guide(w, () => b.x.loop === 6);
  assert.equal(part(w, "spool").act, "wind");
  assert.equal(b.x.done, 1);
  assert.equal(marks[0].act, "next");
  guide(w, () => b.x.done === 2);
  assert.equal(b.x.loop, 7);
  assert.ok(Math.abs(b.x.turn - 2 * Math.PI) < 1e-9);
  assert.ok(marks.every(p => p.act === "done"));
});

test("two real heroes move the plates, and releasing keeps the position but never prints by itself", () => {
  const w = start(3), b = boss(w), [left, right] = parts(w, "plate"), mate = partnerOf(w)!;
  const stock = right.pos[0];
  run(w, .7, { grab: true, action: true });
  assert.equal(b.x.grip, 0);
  assert.equal(right.pos[0], stock);
  assert.equal(b.x.mate, 0);
  guide(w, () => b.x.grip === active(w).id);
  run(w, .26, () => ({ ...toward(w, part(w, "guide").pos), grab: true }));
  assert.ok(right.pos[0] < stock);
  const atRelease = right.pos[0];
  step(w, input());
  assert.equal(b.x.grip, 0);
  assert.equal(b.x.press, 0);
  assert.equal(right.pos[0], atRelease);
  run(w, .9);
  assert.equal(b.x.done, 2);
  assert.equal(b.x.mate, mate.id);
  assert.ok(left.pos[0] > -stock);
  guide(w, () => b.act === "paint");
  assert.equal(right.act, "joined");
  assert.equal(left.act, "joined");
  assert.equal(left.pos[0], -.72);
  assert.equal(right.pos[0], .72);
  assert.equal(b.x.done, 3);
});

test("the gathered friends' mural settles before the frame cries and stays through the finish", () => {
  const joined = (Object.keys(BOSSES) as BossId[]).filter(id => id !== "emptyframe");
  const w = start(3, joined), b = boss(w);
  const assembled = guide(w, () => b.act === "paint");
  assert.ok(said(assembled, "texture") && said(assembled, "paint"));
  assert.deepEqual(b.pos, [5, 0, -7]);
  assert.equal(b.x.mural, 0);
  run(w, 3);
  assert.equal(b.act, "paint");
  assert.equal(b.x.mural, 1);
  run(w, .96);
  assert.equal(b.act, "paint");
  assert.equal(b.x.mural, 1);
  const cry = run(w, .23, {}, () => b.act === "cry");
  assert.ok(said(cry, "cry"));
  assert.equal(b.x.mural, 1);
  const finish = run(w, 3, {}, () => b.act === "dizzy");
  assert.ok(said(finish, "full"));
  assert.equal(b.x.mural, 1);
  assert.deepEqual(w.state.setup.joined, joined);
  put(active(w), b.pos[0], b.pos[2] + 1.16);
  step(w, input());
  step(w, input({ grab: true }));
  assert.equal(b.act, "carried");
  assert.equal(b.x.mural, 1);
});

test("the warm-up pool only catches the pursuer when the hero leads it there", () => {
  const w = stage(0, 11, LEVEL);
  const [light, shade] = w.state.idea!.parts!;
  const c = crook(w, "sneak", light.pos[0], light.pos[2]);
  run(w, 1.52, () => { put(c, light.pos[0], light.pos[2]); return {}; });
  assert.equal(light.act, "ready");
  assert.equal(shade.act, "follow");
  assert.notEqual(c.act, "dizzy");
  put(active(w), light.pos[0] + .8, light.pos[2]);
  const trap = run(w, .2, () => { put(c, light.pos[0], light.pos[2]); return {}; }, () => light.act === "lit");
  assert.ok(said(trap, "caught"));
  assert.equal(light.act, "lit");
  assert.equal(shade.act, "lit");
  assert.equal(c.act, "dizzy");
});

test("the hero paints one still door then its open threshold catches up to three crooks", () => {
  const w = stage(0, 10, { ...LEVEL, team: ["emptyframe", "lamine"] }), hero = active(w);
  const pos: V3[] = [[0, 0, 7.2], [-.65, 0, 7.0], [.67, 0, 7.05], [0, 0, 5.1]];
  const targets = pos.map(p => crook(w, "sneak", p[0], p[2]));
  const use = { by: hero.id, kind: "emptyframe" as const, hits: 0, shots: 0 };
  doors.start(w, hero, use, targets[0]);
  assert.equal(use.shots, 1);
  const shot = w.state.powers![0], place = [...shot.pos] as V3;
  const fixtures = () => {
    targets.forEach((c, i) => put(c, pos[i][0], pos[i][2]));
    return {};
  };
  assert.ok(flatDist(shot.pos, targets[0].pos) < .05);
  run(w, .23, fixtures);
  assert.equal(shot.act, "door");
  assert.equal(use.hits, 0);
  assert.equal(shot.pos[1], .04);
  assert.deepEqual(shot.pos, place);
  run(w, .26, fixtures, () => shot.act === "fade");
  assert.equal(shot.act, "fade");
  assert.equal(use.hits, 3);
  assert.ok(targets.slice(0, 3).every(c => c.act === "dizzy"));
  assert.notEqual(targets[3].act, "dizzy");
});

test("the scene parts suffice without text or hint positions from every direct checkpoint", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const bossStage = ((seed - 1) % 3 + 1) as 1 | 2 | 3;
    const w = createWorld(setup({ ...LEVEL, seed, pals: seed + 9, from: { wave: 3, bossStage } }));
    const camera = createCamera(), player = PLAYERS[seed % 2 ? "beginner" : "planner"](seed);
    for (let i = 0; i < 60 * 80 && w.state.phase !== "won" && w.state.phase !== "lost"; i++) {
      const visible = { ...w.state, hint: null, hintAt: null };
      step(w, player(visible, camera(visible)));
    }
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${bossStage}, act ${boss(w).act}`);
  }
});

test("five blind styles cannot solve the puzzle or the whole level, even after losses", () => {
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

test("The Empty Frame signs use at most four words", () => {
  for (const [name, hint] of Object.entries(signs.hints)) assert.ok(hint.line.split(/\s+/).length <= 4, name);
});
