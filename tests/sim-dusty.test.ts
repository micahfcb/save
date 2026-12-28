import assert from "node:assert/strict";
import { test } from "node:test";
import { dustyNext } from "../src/sim/bosses/dusty.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { setAct } from "../src/sim/world.ts";
import { dusty as signs } from "../src/ui/bosses/dusty.ts";
import { DUSTY_ARROWS, DUSTY_CRATER, DUSTY_CRATER_R, DUSTY_ROUTES } from "../src/worlds/rovervalley.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3) => createWorld(setup({ world: "rovervalley", pals: 5, from: { wave: 3, bossStage } }));
type World = ReturnType<typeof make>;
const boss = (w: World) => w.state.boss!;
const heard = (l: Log, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);
const ground = (w: World) => [boss(w).pos[0], boss(w).pos[2]];
const point = (stage: number, i: number) => [DUSTY_ROUTES[stage - 1][i][0], DUSTY_ROUTES[stage - 1][i][2]];

function start(i: 1 | 2 | 3): World {
  const w = make(i);
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function send(w: World, i: number): Log {
  const p = DUSTY_ARROWS[i].pos, b = boss(w);
  put(active(w), p[0], p[2] + 0.5);
  run(w, 0.06);
  assert.equal(w.state.grabTarget, -2 - i);
  const l = run(w, 0.15, (t) => ({ grab: t < 0.05 }));
  assert.ok(heard(l, "order"));
  assert.equal(b.x.cmd, i);
  assert.equal(b.parts![i].act, "selected");
  assert.equal(b.parts![3 + b.x.at].heading, DUSTY_ARROWS[i].heading);
  assert.equal(active(w).carries, undefined);
  return l;
}
function drive(w: World, i: number): Log {
  send(w, i);
  return run(w, 2, {}, () => boss(w).act === "ready" || boss(w).act === "park");
}

test("the short show orders and displays the two steps in safety", () => {
  const w = make(1);
  run(w, 4, {}, () => w.state.phase === "bossIntro");
  const l = run(w, 6.05, {}, () => {
    assert.equal(w.state.warnings.length, 0);
    return w.state.phase === "boss";
  });
  assert.equal(w.state.phase, "boss");
  for (const e of ["order", "turn", "drive", "step", "park"]) assert.ok(heard(l, e), e);
  assert.equal(boss(w).x.at, 0);
  assert.deepEqual(ground(w), point(1, 0));
});

test("two forward arrows put the rover in the garage without an attack", () => {
  const w = start(1), b = boss(w);
  const first = drive(w, 0);
  assert.ok(heard(first, "step"));
  assert.equal(b.x.at, 1);
  assert.deepEqual(ground(w), point(1, 1));
  assert.equal(b.parts![3].act, "done");
  assert.equal(b.parts![4].act, "active");
  const last = drive(w, 0);
  assert.ok(heard(last, "park"));
  assert.ok(!last.kick && !last.ballHit);
  assert.deepEqual(ground(w), point(1, 2));
  run(w, 1);
  assert.equal(b.stage, 2);
});

test("a wrong arrow shakes, reverses to the last safe tile and keeps the earlier step", () => {
  const w = start(2), b = boss(w);
  drive(w, 0);
  assert.equal(dustyNext(b), 1);
  send(w, 2);
  const reject = run(w, 1.3, {}, () => b.act === "shake");
  assert.ok(heard(reject, "wrong"));
  assert.ok(b.pos[0] > DUSTY_ROUTES[1][1][0] + 0.55);
  const corrected = run(w, 1, {}, () => b.act === "ready");
  assert.ok(heard(corrected, "back"));
  assert.equal(b.x.at, 1);
  assert.deepEqual(ground(w), point(2, 1));
  assert.equal(b.parts![3].act, "done");
  const turn = drive(w, 1);
  assert.ok(heard(turn, "step"));
  assert.equal(b.heading, -Math.PI / 2);
  assert.deepEqual(ground(w), point(2, 2));
});

test("the crater stops the rover outside its rim and a correct four-command path parks him", () => {
  const w = start(3), b = boss(w);
  send(w, 2);
  assert.equal(b.x.crater, 1);
  assert.equal(b.parts![8].act, "near");
  const reject = run(w, 1.3, {}, () => b.act === "shake");
  assert.ok(heard(reject, "crater"));
  assert.ok(Math.hypot(b.pos[0] - DUSTY_CRATER[0], b.pos[2] - DUSTY_CRATER[2]) > DUSTY_CRATER_R + 1.34);
  run(w, 1, {}, () => b.act === "ready");
  assert.equal(b.x.at, 0);
  assert.equal(b.parts![8].act, "pit");
  for (const [i, cmd] of [0, 2, 0, 2].entries()) {
    drive(w, cmd);
    assert.equal(b.x.at, i + 1);
    assert.deepEqual(ground(w), point(3, i + 1));
  }
  assert.equal(b.act, "park");
  const done = run(w, 1.1);
  assert.ok(heard(done, "full"));
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 1);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
});

test("after a moment to read the track, the hint points to the actual arrow", () => {
  const w = start(2);
  run(w, 0.04);
  assert.equal(w.state.hint, "dusty-track");
  run(w, 2.2);
  assert.equal(w.state.hint, "dusty-arrow");
  assert.deepEqual(w.state.hintAt, DUSTY_ARROWS[0].pos);
});

test("the chosen command finishes even if the player moves during it", () => {
  const w = start(2), b = boss(w);
  send(w, 0);
  run(w, 1.1, { move: [0, -1], grab: true });
  assert.equal(b.x.at, 1);
  assert.deepEqual(ground(w), point(2, 1));
  assert.equal(b.x.cmd, -1);
});

test("each mini grabber seeks a different crook and puts him down dizzy", () => {
  const w = stage(0, 12, { team: ["dusty", "lamine", "sprinkle", "ghost", "robot"] });
  const row = [-2.75, 0, 2.75].map((x) => crook(w, "shield", x, x ? 8.9 : 9.9));
  for (const c of row) setAct(c, "rest", 30);
  run(w, 0.05);
  step(w, input({ action: true, move: [0, 0.3] }));
  assert.equal(w.state.powers?.length, 3);
  const l = run(w, 1.35);
  assert.ok(row.every((c) => c.act === "dizzy"));
  assert.equal(l.all.filter(({ e }) => e.type === "power" && e.what === "hit").length, 3);
  assert.equal(w.state.powers?.length, 0);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
