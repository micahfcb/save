import assert from "node:assert/strict";
import { test } from "node:test";
import { VASE_HANDS, VASE_WHEEL } from "../src/sim/bosses/vase.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { wrap } from "../src/sim/math.ts";
import { vase as pot } from "../src/sim/powers/vase.ts";
import { active, flatDist, partnerOf, setAct, units, type World } from "../src/sim/world.ts";
import { vase as signs } from "../src/ui/bosses/vase.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const WORLDS = { world: "potteryshed", pals: 5 } as const;

function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ ...WORLDS, losses, from: { wave: 3, bossStage } }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function onHand(w: World, hand = 0): void {
  put(active(w), VASE_HANDS[hand][0], VASE_HANDS[hand][2]);
  run(w, 1.25, {}, () => {
    const mate = partnerOf(w);
    return !!(mate && flatDist(mate.pos, VASE_HANDS[1 - hand]) < 0.85);
  });
  const mate = partnerOf(w);
  assert.ok(mate && flatDist(mate.pos, VASE_HANDS[1 - hand]) < 1.52);
}

function waitToRelease(w: World): void {
  const b = w.state.boss!;
  run(w, 9, { grab: true }, () => b.x.ready === 1);
  assert.equal(b.act, "pinch");
  assert.equal(b.x.ready, 1);
  assert.ok(Math.abs(wrap(b.x.spin)) <= b.x.angleR);
}

function bossEvent(w: World, what: string): boolean {
  return w.state.events.some((e) => e.type === "boss" && e.what === what);
}

test("the partner demonstrates a shape and release before the player gets a blank", () => {
  const w = createWorld(setup({ ...WORLDS, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  const demo = run(w, 12, (_t, world) => {
    assert.equal(world.state.warnings.length, 0);
    const b = world.state.boss;
    if (b && b.x.demo) {
      assert.equal(b.x.solved, 0);
      if (b.act === "pinch") assert.equal(b.x.actor, partnerOf(world)?.id);
      seen.add(b.act);
    }
    return {};
  }, () => w.state.phase === "boss");
  assert.ok(seen.has("pinch") && seen.has("match"), [...seen].join(","));
  assert.ok(demo.all.some(({ e }) => e.type === "boss" && e.what === "ready"));
  assert.equal(w.state.boss!.x.solved, 0);
  assert.ok(w.state.boss!.x.tall < w.state.boss!.x.goalTall);
});

test("grab is available on either hand, with no countdown for reaching it", () => {
  const w = start(1), b = w.state.boss!;
  run(w, 30, { grab: true });
  assert.equal(b.act, "shape");
  assert.equal(b.x.solved, 0);
  onHand(w, 1);
  assert.equal(w.state.grabs, "grab");
  assert.equal(w.state.button, "none");
  step(w, input({ grab: true }));
  assert.equal(b.x.hand, 1);
  assert.equal(b.x.actor, active(w).id);
  assert.equal(b.parts![0].act, "hold");
  assert.equal(b.parts![1].act, "hold");
});

test("holding changes the clay but only a distinct release locks a dimension", () => {
  const w = start(1), b = w.state.boss!;
  onHand(w);
  waitToRelease(w);
  assert.ok(b.x.tall > 0.73);
  assert.equal(b.x.solved, 0);
  assert.equal(b.parts![2].act, "ready");
  run(w, 17, { grab: true });
  assert.equal(b.x.solved, 0);
  waitToRelease(w);
  step(w, input());
  assert.equal(b.act, "match");
  assert.equal(b.x.solved, 1);
  assert.ok(bossEvent(w, "match"));
});

test("release after rotating away from the guide misses without erasing completed work", () => {
  const w = start(3), b = w.state.boss!;
  onHand(w);
  waitToRelease(w);
  run(w, 5, { grab: true }, () => b.x.ready === 0);
  assert.equal(b.x.ready, 0);
  assert.ok(Math.abs(wrap(b.x.spin)) > b.x.angleR);
  step(w, input());
  assert.equal(b.act, "miss");
  assert.ok(bossEvent(w, "miss"));
  run(w, 0.53);
  assert.equal(b.x.tall, b.x.goalTall);
  assert.equal(b.x.belly, b.x.goalBelly);
  assert.equal(b.x.handles, 0);
  assert.equal(b.x.solved, 2);
  waitToRelease(w);
  step(w, input());
  assert.equal(b.x.solved, 3);
});

test("an early tap gives feedback and keeps already accepted dimensions", () => {
  const w = start(2), b = w.state.boss!;
  onHand(w);
  step(w, input({ grab: true }));
  assert.ok(b.x.belly > 0.19);
  step(w, input());
  assert.equal(b.act, "miss");
  run(w, 0.5);
  assert.equal(b.x.tall, b.x.goalTall);
  assert.equal(b.x.belly, 0.19);
  assert.equal(b.x.solved, 1);
});

test("leaving a grip cancels it even from the release zone", () => {
  const w = start(2), b = w.state.boss!;
  onHand(w);
  waitToRelease(w);
  put(active(w), -7, 2);
  step(w, input());
  assert.equal(b.act, "miss");
  assert.equal(b.x.solved, 1);
});

test("a distant partner must actually arrive before the clay can match", () => {
  const w = start(2), b = w.state.boss!, mate = partnerOf(w)!;
  put(active(w), VASE_HANDS[0][0], VASE_HANDS[0][2]);
  run(w, 1.25, () => {
    put(mate, 15, 3);
    return { grab: true };
  });
  assert.equal(b.x.ready, 0);
  assert.ok(b.x.amount <= 0.18);
  assert.equal(b.parts![1].act, "idle");
  waitToRelease(w);
  assert.equal(b.parts![1].act, "hold");
});

test("a foot latch makes the same release puzzle possible with one fit hero", () => {
  const w = start(1), b = w.state.boss!;
  for (const u of units(w)) if (u.id !== w.state.active) setAct(u, "turned");
  put(active(w), VASE_HANDS[0][0], VASE_HANDS[0][2]);
  waitToRelease(w);
  assert.equal(b.x.clamp, 1);
  assert.equal(b.parts![1].act, "hold");
  step(w, input());
  assert.equal(b.x.solved, 1);
});

test("the shaping wheel stops the player while allowing movement round it", () => {
  const w = start(1), hero = active(w);
  put(hero, VASE_WHEEL[0], VASE_WHEEL[2] + 3);
  run(w, 1.5, { move: [0, 1] });
  assert.ok(hero.pos[2] >= VASE_WHEEL[2] + 1.26);
  run(w, 0.7, { move: [1, 0] });
  assert.ok(hero.pos[0] > 2.5);
});

test("all three dimensions lock in order and the final vase is available to grab and carry", () => {
  const w = start(1), b = w.state.boss!;
  for (const n of [1, 2, 3]) {
    assert.equal(b.stage, n);
    onHand(w, n % 2);
    waitToRelease(w);
    step(w, input());
    assert.equal(b.x.solved, n);
    run(w, 1.4);
  }
  assert.equal(b.act, "dizzy");
  put(active(w), VASE_WHEEL[0], VASE_WHEEL[2] + 0.9);
  step(w, input());
  const taken = run(w, 1.3, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried", taken.all.map(({ e }) => e.type).join(","));
});

test("after a loss, the checkpoint restores accepted dimensions and offers the next grip", () => {
  const w = start(2, 2), b = w.state.boss!;
  assert.equal(b.x.solved, 1);
  assert.equal(b.x.tall, b.x.goalTall);
  onHand(w);
  waitToRelease(w);
  step(w, input());
  assert.equal(b.x.solved, 2);
});

test("a wave pot traps only a crook after play has started", () => {
  const w = stage(0, 11, WORLDS);
  const tile = w.state.idea!.parts![0];
  assert.equal(tile.act, "sit");
  const bad = crook(w, "sneak", 14, 6);
  run(w, 1.4);
  put(bad, tile.pos[0], tile.pos[2]);
  step(w, input());
  assert.equal(w.state.idea!.x.caught, 1);
  assert.equal(tile.act, "used");
  assert.ok(bossEvent(w, "caught"));
});

test("the hero drops one physical pot and traps only one awake target", () => {
  const w = stage(0, 8, { ...WORLDS, team: ["vase", "lamine"] });
  const hero = active(w), one = crook(w, "sneak", 0, 3), two = crook(w, "shield", 0.35, 3.25);
  const use = { by: hero.id, kind: "vase" as const, hits: 0, shots: 0 };
  pot.start(w, hero, use, one);
  const shot = w.state.powers![0];
  assert.equal(use.shots, 1);
  assert.equal(shot.act, "drop");
  assert.equal(shot.pos[1], 3.8);
  assert.equal(shot.pos[0], one.pos[0]);
  run(w, 0.55, () => {
    put(one, 0, 3);
    put(two, 0.35, 3.25);
    return {};
  });
  assert.equal(shot.act, "trap");
  assert.equal(shot.pos[1], 0);
  assert.equal(use.hits, 1);
  assert.equal(one.act, "dizzy");
  assert.notEqual(two.act, "dizzy");
});

test("every vase hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
