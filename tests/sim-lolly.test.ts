import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { wrap } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { lolly as spiral } from "../src/sim/powers/lolly.ts";
import { flatDist, type World } from "../src/sim/world.ts";
import { lolly as signs } from "../src/ui/bosses/lolly.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "lollylane" as const, seed: 13, pals: 3 };
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find(p => p.id === id)!;
const parts = (w: World, id: string) => boss(w).parts!.filter(p => p.id === id);
const event = (w: World, what: string) => w.state.events.some(e => e.type === "boss" && e.what === what);
const said = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ ...LEVEL, losses, from: { wave: 3, bossStage } }));
  run(w, 13, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3, near = .20): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2], d = Math.hypot(x, z);
  if (d < near) return {};
  const s = Math.min(1, d / .87);
  return { move: [s * x / d, -s * z / d] };
}

function guide(w: World, done: () => boolean, seconds = 28): void {
  const b = boss(w);
  run(w, seconds, () => {
    const p = part(w, "guide");
    const press = !w.held.grab && b.act === "ready" && w.state.grabs === "grab" && flatDist(active(w).pos, p.pos) < 1.15;
    return { ...(p.act === "off" ? {} : toward(w, p.pos)), grab: b.act === "tug" || press };
  }, done);
  assert.ok(done(), `stage ${b.stage}, act ${b.act}, step ${b.x.step}, wound ${b.x.wound}`);
}

test("the partner takes real demo steps while the first spiral stays wound", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 13, () => {
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) assert.equal(boss(w).x.wound, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.ok(said(log, "ride"));
  assert.ok(said(log, "foot"));
  assert.equal(boss(w).x.step, 0);
  assert.equal(boss(w).x.wound, 0);
});

test("the stripe carries an idle hero around its center without earning another footprint", () => {
  const w = start(1), b = boss(w);
  guide(w, () => b.act === "walk");
  const a = active(w), before = [...a.pos] as V3, phase = b.x.angle, stepBefore = b.x.step;
  put(a, a.pos[0], a.pos[2]);
  run(w, .66);
  assert.ok(flatDist(a.pos, before) > 1.1, "turning candy carries someone who stands still");
  assert.ok(wrap(b.x.angle - phase) > .15);
  assert.equal(b.x.step, stepBefore);
  assert.equal(b.x.ride, 1);
  guide(w, () => b.x.step >= 5);
  assert.ok(parts(w, "foot").filter(p => p.act === "lit").length >= 2);
});

test("starting in the center cannot skip the ordered stripe", () => {
  const w = start(1), b = boss(w);
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 1.2, { grab: true });
  assert.equal(b.act, "find");
  assert.equal(b.x.step, 0);
  assert.equal(b.x.ride, 0);
  assert.equal(b.x.wound, 0);
  assert.equal(w.state.grabs, "none");
  guide(w, () => b.act === "ready");
  assert.equal(b.x.step, 24);
});

test("the reversed stripe makes cracks slip only if the player lingers, without clearing progress", () => {
  const w = start(2), b = boss(w);
  const before = b.x.angle;
  run(w, .63);
  assert.ok(wrap(b.x.angle - before) < -.16);
  guide(w, () => b.x.step === 5);
  const brittle = parts(w, "stripe")[5];
  assert.equal(brittle.act, "cracked");
  assert.equal(part(w, "guide").act, "gap");
  assert.equal(w.state.hint, "lolly-gap");
  const lit = parts(w, "foot").filter(p => p.act === "lit").length;
  put(active(w), brittle.pos[0], brittle.pos[2]);
  run(w, .51, {}, () => b.act === "recover");
  assert.equal(b.act, "recover");
  assert.ok(event(w, "slip"));
  assert.equal(b.x.wound, 1);
  assert.equal(b.x.step, 5);
  assert.equal(parts(w, "foot").filter(p => p.act === "lit").length, lit);
  const walk = run(w, 8, () => toward(w, part(w, "guide").pos), () => b.x.step >= 7);
  assert.ok(said(walk, "gap"));
  assert.ok(b.x.step >= 7);
});

test("the false fork carries the hero without credit and curls back to the next real step", () => {
  const w = start(3), b = boss(w);
  guide(w, () => b.x.step === 8);
  const branch = parts(w, "fork");
  assert.equal(branch.length, 4);
  assert.ok(branch.every(p => p.act === "fork" && p.dur > .4));
  put(active(w), branch[1].pos[0], branch[1].pos[2]);
  run(w, .42);
  assert.equal(b.x.fork, 1);
  assert.equal(b.x.ride, 1);
  assert.equal(b.x.step, 8);
  assert.equal(b.act, "walk");
  guide(w, () => b.x.step >= 9);
  assert.equal(b.x.fork, 0);
});

test("tugging requires real outward movement, and the released skirt lifts and spins away", () => {
  const w = start(3, 3), b = boss(w), u = active(w);
  assert.equal(b.x.wound, 2);
  guide(w, () => b.act === "tug");
  put(u, u.pos[0], u.pos[2]);
  run(w, .56, { grab: true });
  assert.equal(b.act, "tug");
  assert.equal(b.x.pull, 0);
  step(w, input());
  assert.equal(b.act, "ready");
  assert.equal(b.x.step, 24);
  assert.equal(b.x.wound, 2);
  guide(w, () => b.act === "unwind");
  assert.equal(b.x.wound, 3);
  assert.equal(part(w, "stick").act, "free");
  const p = parts(w, "stripe")[0], before = [...p.pos] as V3;
  run(w, .91);
  assert.ok(b.x.skirt > .42 && p.pos[1] > .6 && flatDist(before, p.pos) > 2);
  run(w, 1.0);
  assert.equal(b.act, "dizzy");
  put(u, b.pos[0], b.pos[2] + .64);
  step(w, input());
  step(w, input({ grab: true }));
  assert.equal(b.act, "carried");
});

test("the wave stripe lights only when a hero crosses it and traps a physical follower", () => {
  const w = stage(0, 11, LEVEL), lane = w.state.idea!.parts!.find(p => p.id === "stripe")!;
  const c = crook(w, "sneak", lane.pos[0], lane.pos[2]);
  run(w, 1.37, () => { put(c, lane.pos[0], lane.pos[2]); return {}; });
  assert.equal(lane.act, "fresh");
  put(active(w), lane.pos[0] + .72, lane.pos[2]);
  put(c, lane.pos[0], lane.pos[2] - .31);
  step(w, input());
  assert.equal(c.act, "dizzy");
  assert.equal(w.state.idea!.x.caught, 1);
  assert.ok(event(w, "ride") && event(w, "caught"));
});

test("one candy spiral really turns three nearby crooks before they go dizzy", () => {
  const w = stage(0, 10, { ...LEVEL, team: ["lolly", "lamine"] }), a = active(w);
  const pos: V3[] = [[0, 0, 5.67], [-.89, 0, 5.33], [.82, 0, 5.34]];
  const targets = pos.map(p => crook(w, "sneak", p[0], p[2]));
  const use = { by: a.id, kind: "lolly" as const, hits: 0, shots: 0 };
  spiral.start(w, a, use, targets[0]);
  assert.equal(use.shots, 1);
  const s = w.state.powers![0];
  assert.equal(s.act, "spiral");
  run(w, .71, () => {
    targets.forEach((c, i) => put(c, pos[i][0], pos[i][2]));
    return {};
  }, () => s.act === "swirl");
  assert.equal(s.act, "swirl");
  assert.equal(use.hits, 0, "the crooks are still turning");
  assert.ok(targets.every(c => c.act === "stuck"));
  const before = targets.map(c => [...c.pos] as V3);
  run(w, .24);
  assert.ok(targets.some((c, i) => flatDist(c.pos, before[i]) > .36));
  run(w, .51);
  assert.equal(use.hits, 3);
  assert.ok(targets.every(c => c.act === "dizzy"));
});

test("a player with no plan can read the marks without hint words", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const n = ((seed - 1) % 3 + 1) as 1 | 2 | 3;
    const w = createWorld(setup({ ...LEVEL, seed, pals: seed + 9, from: { wave: 3, bossStage: n } }));
    const cam = createCamera(), player = PLAYERS.beginner(seed);
    for (let i = 0; i < 60 * 82 && w.state.phase !== "won"; i++) {
      const visible = { ...w.state, hint: null, hintAt: null };
      step(w, player(visible, cam(visible)));
    }
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${n}, act ${boss(w).act}`);
  }
});

test("Lolly’s signs use at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
