import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { active, setAct, type World } from "../src/sim/world.ts";
import { yawn as signs } from "../src/ui/bosses/yawn.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

function start(bossStage: 1 | 2 | 3): World {
  const w = createWorld(setup({ world: "pajamaparty", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 15, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function atPart(w: World, i: number, offset = 0.6): void {
  const [x, , z] = w.state.boss!.parts![i].pos;
  put(active(w), x, z + offset);
  run(w, 0.08);
}
function tuck(w: World, i: number): void {
  atPart(w, i);
  assert.equal(w.state.grabTarget, -2 - i);
  const log = run(w, 1.45, { grab: true });
  assert.ok(log.all.some(({ e }) => e.type === "boss" && e.what === "tuck"));
  run(w, 0.56);
}
function blink(w: World): void {
  step(w, input({ grab: true }));
  step(w, input());
}

test("the short harmless introduction demonstrates the quilt tuck", () => {
  const w = createWorld(setup({ world: "pajamaparty", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let duration = 0;
  for (let i = 0; i < 900 && w.state.phase !== "boss"; i++) {
    step(w, input());
    if (w.state.phase === "bossIntro") duration += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.equal(w.state.phase, "boss");
  assert.ok(seen.has("tug"), [...seen].join());
  assert.ok(seen.has("relax"), [...seen].join());
  assert.ok(duration < 6.1, String(duration));
});
test("short tugs ruffle the nearest corner and Attack remains quiet", () => {
  const w = start(1), b = w.state.boss!;
  atPart(w, 0);
  assert.equal(w.state.button, "none");
  step(w, input({ action: true }));
  assert.equal(w.state.ball.state, "ready");
  assert.equal(b.x.left, 0);
  blink(w);
  assert.equal(b.act, "ruffle");
  assert.equal(b.parts![0].act, "ruffle");
  assert.equal(b.x.left, 0);
  assert.equal(b.x.pull, 0);
  tuck(w, 0);
  assert.equal(b.stage, 2);
});
test("tucking on arrival from the marked edge never picks up a corner", () => {
  const w = start(2), b = w.state.boss!;
  atPart(w, 1, 2.46);
  assert.equal(w.state.grabTarget, -3);
  run(w, 0.66, { grab: true });
  assert.equal(b.act, "tug");
  assert.equal(active(w).carries, undefined);
  assert.ok(b.x.pull > 0.35);
  run(w, 0.7, { grab: true });
  assert.equal(b.x.right, 1);
  assert.equal(active(w).carries, undefined);
});
test("corners are independent and a failed tug preserves the other side", () => {
  const w = start(2), b = w.state.boss!;
  tuck(w, 1);
  assert.equal(b.x.right, 1);
  assert.equal(b.stage, 2);
  atPart(w, 0);
  blink(w);
  assert.equal(b.x.left, 0);
  assert.equal(b.x.right, 1);
  tuck(w, 0);
  assert.equal(b.stage, 3);
});
test("the lamp waits for both tucks, toys recover, and the snore restores catch", () => {
  const w = start(3), b = w.state.boss!;
  atPart(w, 2);
  assert.equal(w.state.grabTarget, null);
  blink(w);
  assert.equal(b.x.dark, 0);
  tuck(w, 0);
  tuck(w, 1);
  const [x, , z] = b.parts![3].pos;
  put(active(w), x, z);
  const squeak = run(w, 0.1);
  assert.ok(squeak.all.some(({ e }) => e.type === "boss" && e.what === "squeak"));
  assert.equal(b.parts![3].act, "squeak");
  assert.equal(b.x.left, 1);
  assert.equal(b.x.right, 1);
  atPart(w, 2);
  assert.equal(w.state.grabTarget, null);
  blink(w);
  assert.equal(b.x.dark, 0);
  run(w, 1.25);
  assert.equal(b.parts![3].act, "ready");
  assert.equal(w.state.grabTarget, -4);
  blink(w);
  assert.equal(b.x.dark, 1);
  assert.equal(b.act, "snore");
  run(w, 1.05);
  assert.equal(b.act, "dizzy");
  assert.equal(w.state.button, "kick");
  const [bx, , bz] = b.pos;
  put(active(w), bx, bz + 0.6);
  run(w, 0.08);
  blink(w);
  assert.equal(b.act, "carried");
});
test("a full-speed detour avoids squeaky toys", () => {
  const w = start(3), b = w.state.boss!;
  tuck(w, 0);
  tuck(w, 1);
  const log = [];
  for (const target of [b.parts![6].pos, b.parts![2].pos]) {
    log.push(...run(w, 4, () => {
      const p = active(w).pos, x = target[0] - p[0], z = target[2] - p[2], d = Math.hypot(x, z);
      return d > 0.68 ? { move: [x / d, -z / d] } : {};
    }, () => Math.hypot(target[0] - active(w).pos[0], target[2] - active(w).pos[2]) < 0.7).all);
  }
  assert.ok(!log.some(({ e }) => e.type === "boss" && e.what === "squeak"));
  assert.equal(w.state.grabTarget, -4);
});
test("a feather drifts into a cloud and puts a nearby group to sleep", () => {
  const w = stage(0, 15, { team: ["yawn", "sprinkle", "lamine", "word", "pitch"] });
  const center = crook(w, "shield", 0, 11), side = crook(w, "shield", 0.83, 11), outside = crook(w, "shield", 3, 11);
  for (const c of [center, side, outside]) setAct(c, "rest", 99);
  step(w, input({ action: true }));
  const acts = new Set<string>();
  const log = run(w, 1.55, () => {
    for (const s of w.state.powers ?? []) acts.add(s.act);
    return {};
  });
  assert.deepEqual([...acts], ["drift", "drowse", "fade"]);
  assert.equal(center.act, "dizzy");
  assert.equal(side.act, "dizzy");
  assert.equal(outside.act, "rest");
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 2));
});
test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
