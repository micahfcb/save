import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, GameEvent, V3 } from "../src/contract.ts";
import { createWorld } from "../src/sim/index.ts";
import { setAct, type World } from "../src/sim/world.ts";
import { FLOWER_LEFT, FILL, SHOO, SNAIL } from "../src/sim/weed.ts";
import { weed as signs } from "../src/ui/bosses/weed.ts";
import { FLOWERS, SPRING } from "../src/worlds/gianthedge.ts";
import { active, crook, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: Boss["stage"] = 1) => {
  const w = createWorld(setup({ world: "gianthedge", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const eventOf = (name: string) => ({ e }: { e: GameEvent }) => e.type === "boss" && e.what === name;
const grab = (t: number) => ({ grab: t < 0.12 });

function grabAt(w: World, at: V3, id: number, time = 0.8) {
  put(active(w), at[0], at[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, id);
  const log = run(w, time, grab);
  assert.equal(active(w).carries, undefined);
  return log;
}

test("the safe introduction shows three pours, one bloom, and Wally's shade", () => {
  const w = createWorld(setup({ world: "gianthedge", pals: 5, from: { wave: 3, bossStage: 1 } }));
  let show = 0;
  const log = run(w, 10, () => {
    if (w.state.phase === "bossIntro") show += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.ok(show > 5 && show < 6.1);
  assert.equal(log.all.filter(eventOf("pour")).length, 3);
  assert.equal(log.all.filter(eventOf("bloom")).length, 1);
  assert.equal(log.all.filter(eventOf("shade")).length, 1);
  assert.equal(w.state.boss!.x.left, 0);
});

test("a flower needs three measures and the second stage brings the snail", () => {
  const w = start(), b = w.state.boss!;
  for (const [i, act] of ["sprout", "bud", "bloom"].entries()) {
    grabAt(w, FLOWERS[0], FLOWER_LEFT);
    assert.equal(b.x.left, i + 1);
    assert.equal(b.parts![0].act, act);
  }
  assert.equal(b.act, "shade");
  run(w, 1.3);
  assert.equal(b.stage, 2);
  assert.equal(b.parts![1].act, "hidden");
  assert.equal(b.parts![SNAIL].act, "retreat");
});

test("the snail telegraphs its bite and shooing it protects the flower", () => {
  const w = start(2), b = w.state.boss!, snail = b.parts![SNAIL];
  grabAt(w, FLOWERS[0], FLOWER_LEFT);
  put(active(w), -6, 7.9);
  const first = run(w, 10, {}, () => snail.act === "nibble");
  assert.ok(first.all.some(eventOf("nibble")));
  assert.ok(snail.dur >= 1.2);
  const bitten = run(w, 3, {}, () => b.x.left === 0);
  assert.ok(bitten.all.some(eventOf("bite")));
  assert.equal(b.parts![0].act, "seed");
  grabAt(w, FLOWERS[0], FLOWER_LEFT);
  put(active(w), -6, 7.9);
  run(w, 15, {}, () => snail.act === "nibble");
  assert.equal(snail.act, "nibble");
  const shoo = grabAt(w, snail.pos, SHOO);
  assert.ok(shoo.all.some(eventOf("shoo")));
  assert.equal(snail.act, "shell");
  run(w, 2.7);
  assert.equal(b.x.left, 1);
});

test("Action shooes the marked snail from a distance", () => {
  const w = start(2), snail = w.state.boss!.parts![SNAIL];
  run(w, 10, {}, () => snail.act === "crawl");
  put(active(w), snail.pos[0], snail.pos[2] + 3.6);
  run(w, 0.05);
  assert.equal(w.state.target, SHOO);
  const log = run(w, 1, (t) => ({ action: t < 0.1 }));
  assert.ok(log.all.some(eventOf("shoo")));
  assert.equal(snail.act, "shell");
  assert.equal(w.state.boss!.x.left, 0);
});

test("the partner demonstrates watering when the player needs help", () => {
  const w = start(), b = w.state.boss!;
  b.x.vain = b.x.due;
  b.t = b.dur;
  const log = run(w, 7, t => ({ move: [t < 0.3 ? 1 : 0, 0] }), () => b.x.left === 1);
  assert.ok(log.all.some(eventOf("teach")));
  assert.ok(log.all.some(eventOf("grow")));
  assert.equal(b.x.left, 1);
});

test("the final two flowers use six measures with one spring refill", () => {
  const w = start(3), b = w.state.boss!;
  for (let i = 0; i < 3; i++) grabAt(w, FLOWERS[0], FLOWER_LEFT);
  assert.equal(b.x.water, 0);
  assert.equal(b.x.need, 1);
  put(active(w), FLOWERS[1][0], FLOWERS[1][2]);
  run(w, 0.08);
  assert.notEqual(w.state.grabTarget, -3);
  const filled = grabAt(w, SPRING, FILL);
  assert.ok(filled.all.some(eventOf("filled")));
  assert.equal(b.x.water, 3);
  for (let i = 0; i < 3; i++) grabAt(w, FLOWERS[1], -3);
  assert.equal(b.x.right, 3);
  run(w, 1.3);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.16, grab);
  assert.equal(b.act, "carried");
});

test("flower shade cancels a gust warning", () => {
  const w = start(), b = w.state.boss!;
  grabAt(w, FLOWERS[0], FLOWER_LEFT);
  grabAt(w, FLOWERS[0], FLOWER_LEFT);
  run(w, 15, {}, () => b.act === "aim");
  assert.equal(w.state.warnings.length, 1);
  assert.ok(w.state.warnings[0].dur >= 1.2);
  const log = grabAt(w, FLOWERS[0], FLOWER_LEFT);
  assert.ok(log.all.some(eventOf("shade")));
  assert.ok(!log.all.some(eventOf("gust")));
  assert.equal(w.state.warnings.length, 0);
});

test("in a wave the snail can be circled and watering disarms a nearby crook", () => {
  const [x, , z] = FLOWERS[0];
  const w = stage(x, z + 1.7, { world: "gianthedge" });
  const snail = w.state.idea!.parts![SNAIL];
  snail.pos = [x, 0, z + 0.8];
  snail.act = "crawl";
  w.state.idea!.x.snail = 0;
  run(w, 0.05);
  assert.equal(w.state.grabTarget, SHOO);
  const c = crook(w, "shield", x + 1.65, z);
  setAct(c, "rest", 99);
  const log = grabAt(w, [x, 0, z - 1.3], FLOWER_LEFT, 1);
  assert.ok(log.all.some(eventOf("caught")));
  assert.equal(c.act, "dizzy");
});

test("the playable Weed grows under several crooks through a shield", () => {
  const w = stage(0, 16, { team: ["weed", "lamine"] });
  const a = crook(w, "shield", 0, 12), b = crook(w, "shield", 1.24, 11.7);
  const c = crook(w, "shield", -1.24, 11.7), far = crook(w, "shield", 5, 12);
  for (const u of [a, b, c, far]) setAct(u, "rest", 99);
  setAct(a, "hunt");
  a.heading = Math.PI;
  const log = run(w, 0.48, (t) => ({ action: t < 0.12 }));
  const patch = w.state.powers?.find((p) => p.act === "grow");
  assert.ok(patch);
  assert.deepEqual(new Set(patch.units), new Set([a.id, b.id, c.id]));
  assert.ok(a.pos[1] > 0);
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "hit" && e.hits === 3));
  assert.equal(far.act, "rest");
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
