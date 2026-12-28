import assert from "node:assert/strict";
import { test } from "node:test";
import { HOVER, type V3 } from "../src/contract.ts";
import { BOOK_THICKNESS, bookApproach, bookGoal, bookHome, stairHeight } from "../src/sim/bosses/bookworm.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { bookworm as signs } from "../src/ui/bosses/bookworm.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const world = { world: "bookshelf" } as const;
const start = (bossStage: 1 | 2 | 3 = 1) => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const told = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);
const place = (w: World, p: V3) => put(active(w), p[0], p[2]);
function toward(w: World, p: V3) {
  const a = active(w);
  if (flatDist(a.pos, p) <= 0.22) return input();
  return input({ move: [0, 0.83], camera: headingOf(p[0] - a.pos[0], p[2] - a.pos[2]) });
}
function solve(w: World) {
  const b = w.state.boss!;
  const raw = w.boss!.hint(w);
  if (raw?.at) return toward(w, raw.at);
  if (b.act !== "build" || b.x.slide >= 0) return input();
  const i = b.x.next, p = b.parts![i], a = active(w);
  const outside = (a.pos[0] - p.pos[0]) * Math.sign(p.pos[0]) > 0.62 && Math.abs(a.pos[2] - p.pos[2]) < 1.11;
  return toward(w, outside ? p.pos : bookApproach(b, i));
}

test("the partner genuinely slides the smallest book, but the show does not build the player's stair", () => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 10, {}, () => w.state.phase === "boss");
  assert.ok(told(log, "slide") && told(log, "lock"));
  assert.equal(w.state.warnings.length, 0);
  const b = w.state.boss!;
  assert.equal(b.x.placed, 0);
  assert.equal(b.x.demo, 0);
  assert.equal(b.parts![0].act, "ready");
  assert.equal(b.parts![8].act, "off");
});

test("a real push moves the book to the shallow goal and opens part of the lamp beam", () => {
  const w = start(), b = w.state.boss!, p = b.parts![0];
  const home = [...p.pos] as V3;
  place(w, bookApproach(b, 0));
  const slide = run(w, 0.34, () => toward(w, home));
  assert.ok(told(slide, "slide"));
  assert.ok(p.pos[0] > home[0]);
  assert.equal(p.act, "sliding");
  assert.equal(b.x.placed, 0);
  assert.ok(told(run(w, 0.8), "lock"));
  assert.equal(p.act, "placed");
  assert.equal(b.x.placed, 1);
  assert.ok(flatDist(p.pos, bookGoal(b, 0).pos) < 0.015);
  assert.equal(b.parts![8].act, "glow");
  assert.ok(b.x.beam > 0 && b.x.beam < 1);
});

test("a too-thick book can be pulled back without undoing the earlier step", () => {
  const w = start(), b = w.state.boss!;
  run(w, 17, () => solve(w), () => b.x.placed === 1);
  assert.equal(b.x.placed, 1);
  const wrong = b.parts![2];
  place(w, bookApproach(b, 2));
  const log = run(w, 1.2, () => toward(w, bookHome(b, 2)), () => wrong.act === "wrong");
  assert.ok(told(log, "wrong"));
  assert.equal(b.x.placed, 1);
  assert.equal(b.parts![0].act, "placed");
  const pulling = run(w, 2.4, () => solve(w), () => wrong.act === "ready");
  assert.ok(told(pulling, "pull"));
  assert.deepEqual(wrong.pos, bookHome(b, 2));
  assert.equal(b.x.placed, 1);
  assert.equal(b.parts![0].act, "placed");
});

test("a misplaced book also slides back on its own if the player walks away", () => {
  const w = start(), b = w.state.boss!, p = b.parts![1];
  place(w, bookApproach(b, 1));
  run(w, 1.3, () => toward(w, bookHome(b, 1)), () => p.act === "wrong");
  assert.equal(p.act, "wrong");
  place(w, [0, 0, 13]);
  assert.ok(told(run(w, 4.1), "pull"));
  assert.equal(p.act, "ready");
  assert.equal(b.x.placed, 0);
});

test("the mystery page reveals the absent middle book without taking the first stair away", () => {
  const w = start(2), b = w.state.boss!;
  assert.equal(b.parts![1].act, "hidden");
  run(w, 15, () => solve(w), () => b.x.placed === 1);
  assert.equal(b.parts![0].act, "placed");
  assert.equal(bookGoal(b, 1).act, "missing");
  assert.equal(w.boss!.hint(w)?.hint, "book-gap");
  const log = run(w, 13, () => solve(w), () => b.parts![9].act === "found");
  assert.ok(told(log, "page"));
  assert.equal(b.parts![1].act, "ready");
  assert.equal(b.parts![0].act, "placed");
});

test("nudging the sleeping book wakes it before it can slide", () => {
  const w = start(3), b = w.state.boss!, thick = b.parts![3];
  assert.equal(thick.act, "asleep");
  place(w, bookApproach(b, 3));
  const log = run(w, 0.37, () => toward(w, bookHome(b, 3)));
  assert.ok(told(log, "wake"));
  assert.equal(thick.act, "wake");
  assert.equal(b.x.placed, 0);
  assert.equal(b.x.slide, -1);
  place(w, [0, 0, 15]);
  run(w, 0.82);
  assert.equal(thick.act, "ready");
});

test("the lamp stays dark on approach from behind until the hero actually climbs in order", () => {
  const w = start(), b = w.state.boss!;
  run(w, 33, () => solve(w), () => b.act === "climb");
  assert.equal(b.x.placed, 3);
  assert.equal(b.x.climb, 0);
  place(w, b.parts![8].pos);
  run(w, 2);
  assert.equal(b.parts![8].act, "glow");
  assert.equal(b.x.climb, 0);
  assert.ok(active(w).pos[1] < HOVER + 0.03);
  place(w, [0, 0, bookGoal(b, 0).pos[2] + 1.66]);
  const steps = run(w, 5, () => solve(w), () => b.x.climb === 1);
  assert.ok(told(steps, "step"));
  run(w, 0.46);
  assert.ok(active(w).pos[1] > HOVER + BOOK_THICKNESS[0] - 0.1);
  assert.ok(told(run(w, 9, () => solve(w), () => b.act === "rise"), "lamp"));
  assert.ok(active(w).pos[1] > HOVER + stairHeight(b) - 0.24);
});

test("the first lesson lines up a moving climber while an idle child stays on the floor", () => {
  const w = start(), b = w.state.boss!;
  b.x.shows = 4;
  run(w, 33, () => solve(w), () => b.act === "climb");
  assert.equal(b.x.placed, 3);
  place(w, [2.66, 0, bookGoal(b, 0).pos[2] + 1.98]);
  run(w, 0.6);
  assert.equal(b.x.climb, 0);
  assert.equal(active(w).pos[0], 2.66);
  assert.ok(active(w).pos[1] <= HOVER + 0.02);
  run(w, 0.72, { move: [0, 0.67] }, () => b.x.climb >= 1);
  assert.ok(b.x.climb >= 1);
  assert.ok(active(w).pos[0] < 2.3);
  assert.equal(b.parts![8].act, "glow");
});
test("all three checkpoints build, climb, light the lamp and allow the catch after the last rise", () => {
  for (const from of [1, 2, 3] as const) {
    const w = start(from), b = w.state.boss!;
    const l = run(w, 91, () => solve(w), () => b.act === "dizzy");
    assert.equal(l.all.filter(({ e }) => e.type === "boss" && e.what === "lamp").length, 4 - from);
    assert.equal(b.act, "dizzy");
    run(w, 10, () => solve(w), () => flatDist(active(w).pos, b.pos) < 0.83);
    run(w, 0.22, { grab: true });
    assert.equal(b.act, "carried");
  }
});

test("buttons and a waiting partner do not push a book for the player", () => {
  const w = start(), b = w.state.boss!, mate = w.byId.get(w.state.partner!)!;
  const p = bookApproach(b, 0);
  put(mate, p[0], p[2]);
  place(w, p);
  const l = run(w, 22, (t) => ({ action: t % 0.22 < 0.05, grab: t % 0.4 < 0.06 }));
  assert.ok(!told(l, "slide"));
  assert.equal(b.x.placed, 0);
});

test("the wave book slides on a real push and hits a crook on its path", () => {
  const w = stage(0, 15, world), p = w.state.idea!.parts![0];
  const home = [...p.pos] as V3, c = crook(w, "shield", p.pos[0], p.pos[2] - 2.82);
  setAct(c, "rest", 99);
  run(w, 1.35);
  place(w, p.pos);
  run(w, 0.12);
  assert.equal(p.act, "ready");
  const log = run(w, 0.64, { move: [0, 1] });
  assert.ok(told(log, "slide") && told(log, "caught"));
  assert.equal(p.act, "spent");
  assert.equal(c.act, "dizzy");
  place(w, [0, 0, 15]);
  run(w, 5.35);
  assert.deepEqual(p.pos, home);
  assert.equal(p.act, "ready");
});

test("the hero power sends several real tumbling books in a fan", () => {
  const w = stage(0, 13, { ...world, team: ["bookworm", "lamine", "sprinkle"], joined: ["bookworm"] });
  const c = crook(w, "shield", 0, 9.1), extra = crook(w, "shield", 1.71, 8.1);
  for (const u of [c, extra]) setAct(u, "rest", 99);
  run(w, 0.05);
  assert.equal(w.state.button, "power");
  run(w, 0.12, { action: true });
  const shots = w.state.powers!;
  assert.equal(shots.length, 3);
  assert.ok(shots.every((s) => s.act === "tumble"));
  assert.ok(new Set(shots.map((s) => s.heading)).size >= 2);
  assert.ok(shots.every((s) => s.pos[1] > 0.55));
  run(w, 0.78);
  assert.equal(c.act, "dizzy");
  assert.equal(extra.act, "dizzy");
  assert.deepEqual(w.state.powers, []);
});

test("Bookworm signs contain at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
