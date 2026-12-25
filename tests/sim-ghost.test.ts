import assert from "node:assert/strict";
import { test } from "node:test";
import { ghost } from "../src/sim/bosses/ghost.ts";
import { lightLamp } from "../src/sim/lamps.ts";
import { hyp } from "../src/sim/math.ts";
import { createWorld, step } from "../src/sim/index.ts";
import type { World } from "../src/sim/world.ts";
import { active, has, input, put, run, setup, units, type Log } from "./help/sim.ts";

/** The fight has begun. The ghost waits in the open, and the hero stands five metres before him. */
function fight(stage = 1, more = {}): World {
  const w = createWorld(setup({ from: { wave: 3, bossStage: stage }, ...more }));
  while (w.state.phase !== "boss" || w.state.boss!.act !== "drift") step(w, input());
  w.lamps.fill(0);
  for (const p of w.state.props) p.on = p.left = 0;
  for (const u of units(w)) if (u.kind === "pal") put(u, 16, 13);
  place(w, -2, 12);
  put(active(w), -2, 17);
  active(w).heading = 0;
  return w;
}
function place(w: World, x: number, z: number) {
  const b = w.state.boss!;
  b.pos[0] = x;
  b.pos[2] = z;
  b.act = "rest";
  b.t = 0;
  b.dur = 4;
}
const did = (l: Log, what: string) => l.all.some((x) => x.e.type === "boss" && x.e.what === what);
const tap = (t: number) => ({ action: t < 0.1 });
const take = (t: number) => ({ grab: t < 0.1 });

test("in the dark a kick flies through him and he giggles", () => {
  const w = fight();
  run(w, 0.5);
  assert.equal(w.state.target, null, "no mark, because it would not count");
  const l = run(w, 1, tap);
  assert.ok(did(l, "giggle"));
  assert.ok(l.all.some((x) => x.e.type === "ballBlocked" && x.e.why === "ghost"));
  assert.notEqual(w.state.boss!.act, "dizzy");
});

test("before a dark lantern the state names it, so the button can light up, and a kick then lights it", () => {
  const w = fight();
  const lamp = w.spec.props.find((p) => p.kind === "lantern")!;
  put(active(w), lamp.pos[0], lamp.pos[2] + 5);
  place(w, 12, 12);
  run(w, 0.05);
  assert.equal(w.state.prop, lamp.id);
  assert.equal(w.state.target, null);
  assert.ok(run(w, 0.8, tap).all.some((x) => x.e.type === "propOn" && x.e.id === lamp.id));
  // It burns, so another kick there would do nothing.
  place(w, 12, 12);
  run(w, 0.05);
  assert.notEqual(w.state.prop, lamp.id);
});

test("a kick lights a lantern, its light makes him solid, and then a kick knocks him over", () => {
  const w = fight();
  put(active(w), 2.5, 14);
  place(w, 12, 2);
  run(w, 0.05);
  assert.ok(has(run(w, 0.8, tap), "propOn"));
  place(w, 2.5, 10);
  run(w, 0.3);
  assert.ok(w.state.boss!.solid > 0.5);
  run(w, 2.5, {}, () => w.state.ball.state === "ready");
  place(w, 2.5, 10);
  run(w, 0.9, tap);
  assert.equal(w.state.boss!.act, "dizzy");
});

test("sprinkles make him solid without any light", () => {
  const w = fight();
  const b = w.state.boss!;
  assert.ok(ghost.bomb(w, b.pos[0], b.pos[2], 2.4));
  run(w, 0.3);
  assert.equal(b.act, "stuck");
  assert.ok(b.solid > 0.5);
  run(w, 0.8, tap);
  assert.equal(b.act, "dizzy");
});

test("later stages need two kicks, and the first one shows", () => {
  const w = fight(2);
  const b = w.state.boss!;
  ghost.bomb(w, b.pos[0], b.pos[2], 2.4);
  run(w, 0.2);
  assert.ok(did(run(w, 0.8, tap), "hurt"));
  run(w, 3, {}, () => w.state.ball.state === "ready");
  put(active(w), -2, 17);
  place(w, -2, 12);
  active(w).heading = 0;
  ghost.bomb(w, b.pos[0], b.pos[2], 2.4);
  run(w, 0.2);
  run(w, 0.8, tap);
  assert.equal(b.act, "dizzy");
});

test("he slips out twice, the lights go out, and the third time he stays", () => {
  for (const stage of [1, 2, 3]) {
    const w = fight(stage);
    const b = w.state.boss!;
    lightLamp(w, w.spec.props[0].id);
    ghost.jailed(w, -1);
    const l = run(w, 4);
    if (stage < 3) {
      assert.ok(did(l, "slip"));
      assert.equal(b.stage, stage + 1);
      assert.ok(w.lamps.every((x) => x === 0));
    } else {
      assert.ok(l.all.some((x) => x.e.type === "won"));
      assert.equal(w.state.phase, "won");
    }
  }
});

test("he is grabbed and thrown like a crook", () => {
  const w = fight(1);
  const b = w.state.boss!;
  put(active(w), 0, 4);
  active(w).heading = 0;
  b.pos[0] = 0;
  b.pos[2] = 2.6;
  b.act = "dizzy";
  b.t = 0;
  b.dur = 5;
  run(w, 0.05);
  assert.equal(w.state.grabs, "grab");
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.5, take);
  assert.equal(active(w).carries, -1);
  run(w, 6, { grab: true }, () => !!w.state.aim?.lock);
  const l = run(w, 4);
  assert.ok(did(l, "shut"));
  assert.equal(b.stage, 2);
});

test("his breath is announced like every attack, at the lantern, and a kick in the light stops it", () => {
  for (const stop of [false, true]) {
    const w = fight(3);
    const b = w.state.boss!;
    lightLamp(w, "lantern-3");
    b.x.turn = 1;
    b.dur = 0;
    const l = run(w, 8, {}, () => b.act === "inhale");
    assert.equal(b.act, "inhale", "he goes for the light");
    assert.equal(l.all.at(-2)!.e.type, "warn");
    const i = w.spec.props.findIndex((p) => p.id === "lantern-3");
    assert.equal(w.state.warnings.length, 1);
    if (stop) {
      ghost.bomb(w, b.pos[0], b.pos[2], 2.4);
      assert.equal(w.state.warnings.length, 0);
      run(w, 3);
      assert.ok(w.lamps[i] > 0, "the lantern still burns");
    } else {
      run(w, 3, {}, () => b.act === "blow");
      assert.equal(w.lamps[i], 0);
      assert.equal(w.state.warnings.length, 0);
    }
  }
});

test("a new try starts at the stage that was reached", () => {
  const w = createWorld(setup({ from: { wave: 3, bossStage: 2 }, losses: 1 }));
  run(w, 30, {}, () => w.state.phase === "boss");
  assert.equal(w.state.boss!.stage, 2);
  assert.equal(w.state.wave, 3);
});

test("the entrance shows the secret: he shrinks back from a light, and nothing hurts", () => {
  const w = createWorld(setup({ from: { wave: 3, bossStage: 1 } }));
  const l = run(w, 12, {}, () => w.state.phase === "boss");
  assert.ok(did(l, "startled"));
  assert.ok(has(l, "propOn"));
  assert.ok(!has(l, "squashed") && !has(l, "turned"));
});

test("from stage 2 on a drift goes round the light, and he slips out when a lantern is lit beside him. A swoop at the bait ends in the light", () => {
  const w = fight(2);
  const b = w.state.boss!;
  const p = w.spec.props[0].pos;
  const far = () => hyp(b.pos[0] - p[0], b.pos[2] - p[2]);
  const r = w.spec.props[0].r;
  Object.assign(b, { act: "drift", t: 0, dur: 9, pos: [p[0] - 8, 0, p[2]] });
  put(active(w), p[0] + 6, p[2]);
  lightLamp(w, w.spec.props[0].id);
  run(w, 3, () => (assert.ok(far() >= r, `${far().toFixed(1)} m`), {}));
  Object.assign(b, { t: 0, pos: [p[0] + 1, 0, p[2]] });
  run(w, 0.6);
  assert.ok(far() >= r, "out at once");
  put(active(w), p[0], p[2] + 1);
  Object.assign(b, { act: "drift", t: 0, dur: 0.1, pos: [p[0], 0, p[2] + 7] });
  active(w).mind.safe = 9;
  w.lamps[0] = 9;
  run(w, 8, {}, () => b.act === "rest");
  assert.equal(b.x.light, 1);
  assert.ok(b.solid > 0.5);
});

test("in stage 1 he does not know the light yet: a lantern that is lit beside him keeps him", () => {
  const w = fight();
  const b = w.state.boss!;
  const p = w.spec.props[0].pos;
  put(active(w), p[0] + 6, p[2]);
  lightLamp(w, w.spec.props[0].id);
  Object.assign(b, { act: "drift", t: 0, dur: 9, pos: [p[0] + 1, 0, p[2]] });
  run(w, 0.4);
  assert.equal(b.x.light, 1);
});

test("after dives in vain he is announced longer and dives slower, and a lantern burns longer. Not for whoever hammers", () => {
  const dive = (fails: number, mash = 0) => {
    const w = fight(2);
    const b = w.state.boss!;
    Object.assign(b, { act: "drift", t: 0, dur: 0.1 });
    Object.assign(b.x, { fails, mash });
    active(w).mind.safe = 99;
    run(w, 6, {}, () => b.act === "aim");
    const burn = w.boss!.burn?.(w) ?? 0;
    const warn = b.dur;
    run(w, 4, {}, () => b.act === "swoop");
    const from = [...b.pos];
    run(w, 0.2);
    return { warn, burn, speed: hyp(b.pos[0] - from[0], b.pos[2] - from[2]) };
  };
  const [first, later, masher] = [dive(0), dive(3), dive(3, 9)];
  assert.ok(later.warn > first.warn + 0.4 && later.speed < first.speed * 0.8 && later.burn > first.burn + 10, JSON.stringify([first, later]));
  assert.deepEqual(masher, first);
});

test("the bait who was hit just now is not hit again: the dive goes past beside him, and still ends in the light", () => {
  const w = fight(2);
  const b = w.state.boss!;
  const p = w.spec.props[0].pos;
  lightLamp(w, w.spec.props[0].id, 30);
  put(active(w), p[0], p[2] + 1.5);
  active(w).mind.spared = 9;
  Object.assign(b, { act: "drift", t: 0, dur: 0.1, pos: [p[0], 0, p[2] + 8] });
  const l = run(w, 9, {}, () => b.act === "rest");
  assert.ok(!l.all.some((x) => x.e.type === "squashed" && x.e.unit === w.state.active));
  assert.equal(b.act, "rest");
  assert.equal(b.x.light, 1);
});
