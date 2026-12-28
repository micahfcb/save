import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, GameEvent, V3 } from "../src/contract.ts";
import { SLOT } from "../src/sim/fossils.ts";
import { createWorld } from "../src/sim/index.ts";
import { dirX, dirZ } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { bones as signs } from "../src/ui/bosses/bones.ts";
import { CACHE, PILES, STANDS } from "../src/worlds/fossildig.ts";
import { active, crook, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: Boss["stage"] = 1) => {
  const w = createWorld(setup({ world: "fossildig", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const eventOf = (name: string) => ({ e }: { e: GameEvent }) => e.type === "boss" && e.what === name;
const grab = (t: number) => ({ grab: t < 0.12 });

function choose(w: World, i: number, seconds = 0.53) {
  const g = w.state.boss ?? w.state.idea!;
  const p = g.parts![i].pos;
  put(active(w), p[0], p[2]);
  run(w, 0.04);
  assert.equal(w.state.grabTarget, -2 - i);
  const log = run(w, seconds, grab);
  assert.equal(active(w).carries, undefined);
  return log;
}

test("the safe introduction demonstrates two matches and the backward trip", () => {
  const w = createWorld(setup({ world: "fossildig", pals: 5, from: { wave: 3, bossStage: 1 } }));
  let show = 0;
  const log = run(w, 10, () => {
    if (w.state.phase === "bossIntro") show += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.ok(show > 5 && show < 6.1);
  assert.equal(log.all.filter(eventOf("take")).length, 2);
  assert.equal(log.all.filter(eventOf("fit")).length, 2);
  assert.equal(log.all.filter(eventOf("trip")).length, 1);
  assert.equal(w.state.boss!.x.filled, 0);
});

test("the fossil follows the carrier until its matching socket is grabbed", () => {
  const w = start(), b = w.state.boss!;
  choose(w, 0);
  assert.equal(b.x.held, 0);
  assert.equal(b.x.by, active(w).id);
  assert.equal(b.parts![0].act, "held");
  put(active(w), -2.9, 2.3);
  run(w, 0.08);
  assert.ok(flatDist(b.parts![0].pos, active(w).pos) < 0.7);
  const fitted = choose(w, SLOT);
  assert.ok(fitted.all.some(eventOf("fit")));
  assert.equal(b.x.held, -1);
  assert.equal(b.x.filled, 1);
  assert.equal(b.parts![SLOT].act, "filled");
});

test("the wrong silhouette provokes a laugh and returns the fossil", () => {
  const w = start(), b = w.state.boss!;
  choose(w, 0);
  const wrong = choose(w, SLOT + 1);
  assert.ok(wrong.all.some(eventOf("wrong")));
  assert.ok(wrong.all.some(eventOf("giggle")));
  assert.equal(b.x.filled, 0);
  assert.equal(b.parts![SLOT + 1].act, "open");
  run(w, 0.7);
  assert.equal(b.parts![0].act, "ready");
  assert.deepEqual(b.parts![0].pos, PILES[0]);
});

test("a swap sends the carried fossil back where either hero can take it", () => {
  const w = start(), b = w.state.boss!;
  choose(w, 0);
  const by = b.x.by;
  run(w, 0.8, t => ({ swap: t < 0.12 }));
  assert.notEqual(w.state.active, by);
  assert.equal(b.x.held, -1);
  assert.equal(b.parts![0].act, "ready");
  assert.deepEqual(b.parts![0].pos, PILES[0]);
});

test("in the later rounds T-Bone steals and hides a fitted bone", () => {
  const w = start(2), b = w.state.boss!;
  choose(w, 0);
  choose(w, SLOT);
  const stolen = run(w, 3, {}, () => b.x.stolen >= 0 && b.parts![b.x.stolen].act === "ready");
  assert.ok(stolen.all.some(eventOf("steal")));
  assert.ok(stolen.all.some(eventOf("stash")));
  assert.equal(b.x.filled, 0);
  assert.equal(b.x.stolen, 0);
  assert.deepEqual(b.parts![0].pos, CACHE);
  choose(w, 0);
  choose(w, SLOT);
  assert.equal(b.x.stolen, -1);
  assert.equal(b.x.filled, 1);
});

test("four matches put the tail on his nose before he walks backward and trips", () => {
  const w = start(3), b = w.state.boss!;
  choose(w, 0);
  choose(w, SLOT);
  run(w, 3, {}, () => b.x.stolen >= 0 && b.parts![b.x.stolen].act === "ready");
  assert.equal(b.x.stolen, 0);
  for (let i = 0; i < 4; i++) {
    choose(w, i);
    choose(w, SLOT + i);
  }
  assert.equal(b.x.filled, 4);
  assert.equal(b.parts![SLOT + 3].id, "socket-nose");
  assert.equal(b.parts![3].act, "fit");
  assert.equal(b.act, "backwalk");
  const [x, , z] = b.pos, h = b.heading;
  run(w, 0.6);
  assert.ok((b.pos[0] - x) * dirX(h) + (b.pos[2] - z) * dirZ(h) < -0.5);
  run(w, 3, {}, () => b.act === "dizzy");
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.16, grab);
  assert.equal(b.act, "carried");
});

test("the last matching fossil cancels an announced shake", () => {
  const w = start(), b = w.state.boss!;
  choose(w, 0);
  choose(w, SLOT);
  choose(w, 1);
  run(w, 14, {}, () => b.act === "rattle");
  assert.equal(w.state.warnings.length, 1);
  assert.ok(w.state.warnings[0].dur >= 1.2);
  const log = choose(w, SLOT + 1);
  assert.ok(log.all.some(eventOf("backwalk")));
  assert.equal(w.state.warnings.length, 0);
});

test("the partner demonstrates a pickup and a matching placement", () => {
  const w = start(), b = w.state.boss!;
  b.x.vain = b.x.due;
  b.t = b.dur;
  const log = run(w, 10, t => ({ move: [t < 0.3 ? 1 : 0, 0] }), () => b.x.filled === 1);
  assert.ok(log.all.some(eventOf("teach")));
  assert.ok(log.all.some(eventOf("take")));
  assert.ok(log.all.some(eventOf("fit")));
  assert.equal(b.x.filled, 1);
});

test("the wave silhouettes use the same matching skill to stun a nearby crook", () => {
  const [x, , z] = PILES[0];
  const w = stage(x, z, { world: "fossildig" });
  const c = crook(w, "shield", STANDS[0][0] + 2.1, STANDS[0][2]);
  setAct(c, "rest", 99);
  choose(w, 0);
  const log = choose(w, SLOT);
  assert.ok(log.all.some(eventOf("caught")));
  assert.equal(c.act, "dizzy");
});

test("the bone hits along the outbound and return lanes, over a shield", () => {
  const w = stage(0, 16, { team: ["bones", "lamine"] });
  const a = crook(w, "shield", 0, 12);
  setAct(a, "hunt");
  a.heading = Math.PI;
  const out = run(w, 0.75, t => ({ action: t < 0.1 }), () => w.state.powers?.some(s => s.act === "back") ?? false);
  assert.equal(a.act, "dizzy");
  assert.ok(out.all.some(({ e }) => e.type === "power" && e.what === "hit" && e.hits === 1));
  const b = crook(w, "shield", -0.85, 14.65);
  setAct(b, "rest", 99);
  const back = run(w, 0.8);
  assert.ok(back.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 2));
  assert.equal(b.act, "dizzy");
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
