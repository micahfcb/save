import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, GameEvent } from "../src/contract.ts";
import { createWorld } from "../src/sim/index.ts";
import { CART, GAP, GAP_HALF, GAP_MILES, SIGNAL, TRACK_END, onTrack } from "../src/sim/trackwork.ts";
import { setAct, type World } from "../src/sim/world.ts";
import { choo as signs } from "../src/ui/bosses/choo.ts";
import { PILLOW, RACKS, TRACK } from "../src/worlds/trainroom.ts";
import { active, crook, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: Boss["stage"] = 1) => {
  const w = createWorld(setup({ world: "trainroom", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const eventOf = (name: string) => ({ e }: { e: GameEvent }) => e.type === "boss" && e.what === name;
const grab = (t: number) => ({ grab: t < 0.12 });

function choose(w: World, i: number, seconds = 0.53) {
  const g = w.state.boss ?? w.state.idea!, p = g.parts![i].pos;
  put(active(w), p[0], p[2]);
  run(w, 0.04);
  assert.equal(w.state.grabTarget, -2 - i);
  const log = run(w, seconds, grab);
  assert.equal(active(w).carries, undefined);
  return log;
}

test("the harmless introduction lays a track and rolls straight into the pillow", () => {
  const w = createWorld(setup({ world: "trainroom", pals: 5, from: { wave: 3, bossStage: 1 } }));
  let intro = 0;
  const log = run(w, 10, () => {
    if (w.state.phase === "bossIntro") intro += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.ok(intro > 5 && intro < 6.1);
  for (const name of ["take", "laid", "pillow"]) assert.ok(log.all.some(eventOf(name)), name);
  assert.equal(w.state.boss!.x.done, 0);
});

test("the train brakes before an open gap and reverses instead of dropping", () => {
  const w = start(), b = w.state.boss!;
  const log = run(w, 6, {}, () => b.act === "brake");
  assert.ok(log.all.some(eventOf("brake")));
  assert.equal(b.x.rail, GAP_MILES[0] - GAP_HALF);
  assert.equal(b.x.speed, 0);
  assert.equal(b.parts![SIGNAL].act, "red");
  const back = run(w, 5, {}, () => b.x.speed < 0);
  assert.ok(back.all.some(eventOf("back")));
  assert.ok(b.x.rail < GAP_MILES[0] - GAP_HALF);
  assert.equal(b.parts![GAP].act, "open");
});

test("a curve bounces out of the straight gap, then the straight rail fits", () => {
  const w = start(), b = w.state.boss!;
  choose(w, 1);
  assert.equal(b.parts![1].act, "held");
  const wrong = choose(w, GAP);
  assert.ok(wrong.all.some(eventOf("wrong")));
  assert.equal(b.parts![GAP].act, "open");
  run(w, 0.64);
  assert.equal(b.parts![1].act, "ready");
  assert.deepEqual(b.parts![1].pos, RACKS[1]);
  choose(w, 0);
  const fit = choose(w, GAP);
  assert.ok(fit.all.some(eventOf("laid")));
  assert.equal(b.parts![GAP].act, "filled");
  assert.equal(b.parts![0].act, "laid");
});

test("the child can exchange a decoy at the rack without another button", () => {
  const w = start(), b = w.state.boss!;
  choose(w, 1);
  choose(w, 0);
  assert.equal(b.x.held, 0);
  run(w, 0.64);
  assert.equal(b.parts![1].act, "ready");
  assert.deepEqual(b.parts![1].pos, RACKS[1]);
});

test("while the train waits, repairs to the farther gap stay in place", () => {
  const w = start(2), b = w.state.boss!;
  choose(w, 1);
  choose(w, GAP + 1);
  assert.equal(b.x.need, 0);
  assert.equal(b.x.done, 1);
  run(w, 8, {}, () => b.act === "back");
  assert.equal(b.parts![GAP + 1].act, "filled");
  choose(w, 0);
  choose(w, GAP);
  const log = run(w, 8, {}, () => b.act === "pillow");
  assert.ok(log.all.some(eventOf("pillow")));
  assert.equal(b.x.done, 2);
  assert.deepEqual(b.pos, PILLOW);
});

test("the bridge raises the engine before its final pillow catch", () => {
  const w = start(3), b = w.state.boss!;
  for (const i of [1, 2]) {
    choose(w, i);
    choose(w, GAP + i);
  }
  run(w, 9, {}, () => b.pos[1] > 0.53);
  assert.ok(b.pos[1] > 0.53);
  assert.equal(b.parts![GAP + 2].act, "filled");
  run(w, 7, {}, () => b.act === "dizzy");
  assert.equal(b.x.rail, TRACK_END);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.15, grab);
  assert.equal(b.act, "carried");
});

test("steam is announced and the train resumes after a safe dodge", () => {
  const w = start(), b = w.state.boss!;
  run(w, 16, {}, () => b.act === "steam");
  assert.equal(b.act, "steam");
  const [sign] = w.state.warnings;
  assert.equal(sign.shape.kind, "ring");
  assert.ok(sign.dur >= 1.2);
  put(active(w), 10, 6);
  const log = run(w, 2.8);
  assert.ok(log.all.some(eventOf("puff")));
  assert.equal(w.state.warnings.length, 0);
  assert.ok(["run", "brake", "back"].includes(b.act));
});

test("the partner shows both pickup and placement when the player needs help", () => {
  const w = start(), b = w.state.boss!;
  b.x.vain = b.x.due;
  const log = run(w, 11, t => ({ move: [t < 0.3 ? 1 : 0, 0] }), () => b.x.done === 1);
  for (const name of ["teach", "take", "laid"]) assert.ok(log.all.some(eventOf(name)), name);
  assert.equal(b.x.done, 1);
});

test("the practice cart waits, then stuns crooks along the completed rail", () => {
  const [x, , z] = RACKS[0];
  const w = stage(x, z, { world: "trainroom" });
  const [tx, , tz] = TRACK[4];
  const c = crook(w, "shield", tx, tz + 0.45);
  setAct(c, "rest", 99);
  run(w, 1.1);
  assert.equal(w.state.idea!.parts![CART].act, "brake");
  assert.equal(c.act, "rest");
  choose(w, 0);
  choose(w, GAP);
  const log = run(w, 3, {}, () => c.act === "dizzy");
  assert.ok(log.all.some(eventOf("caught")));
  assert.equal(c.act, "dizzy");
});

test("the playable train hauls several passengers and releases them after switching heroes", () => {
  const w = stage(0, 16, { team: ["choo", "lamine"] });
  const a = crook(w, "shield", 0, 12), b = crook(w, "shield", 0, 9.2), c = crook(w, "shield", 0.35, 6.7);
  const far = crook(w, "shield", 4.8, 8);
  for (const u of [a, b, c, far]) setAct(u, "rest", 99);
  setAct(a, "hunt");
  a.heading = Math.PI;
  const train = run(w, 0.82, t => ({ action: t < 0.1 }), () => w.state.powers?.some(s => s.units?.length === 3) ?? false);
  const shot = w.state.powers?.[0];
  assert.ok(shot);
  assert.deepEqual(new Set(shot.units), new Set([a.id, b.id, c.id]));
  assert.ok([a, b, c].every(u => u.act === "carried" && u.carriedBy === shot.id && u.pos[1] > 0.6));
  assert.equal(train.all.filter(({ e }) => e.type === "power" && e.what === "start").length, 1);
  const owner = w.state.active;
  const release = run(w, 1.2, t => ({ swap: t < 0.1 }));
  assert.notEqual(w.state.active, owner);
  assert.equal(far.act, "rest");
  assert.ok(release.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 3));
  assert.ok([a, b, c].every(u => u.act === "dizzy" && u.carriedBy === undefined));
});

test("the route headings are continuous around the toy curves", () => {
  const a = { pos: [0, 0, 0] as [number, number, number], heading: 0 };
  const b = { pos: [0, 0, 0] as [number, number, number], heading: 0 };
  for (const gap of GAP_MILES) {
    onTrack(a, gap - 0.01);
    onTrack(b, gap + 0.01);
    assert.ok(Math.abs(a.heading - b.heading) < 0.03);
  }
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
