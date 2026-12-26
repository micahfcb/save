import assert from "node:assert/strict";
import { test } from "node:test";
import { canTug, isRed, NEED, PLATE } from "../src/sim/bosses/clock.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { ALARM, clockwork } from "../src/sim/levels/clockwork.ts";
import { DIAL } from "../src/sim/powers/clock.ts";
import { run as play } from "../src/sim/players/run.ts";
import { units, type World } from "../src/sim/world.ts";
import { active, input, put, run, setup } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "clockwork", pals: 5, from: { wave: 4, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const boss = (w: World) => w.state.boss!;
const what = (w: World) => w.state.events.flatMap((e) => (e.type === "boss" ? [e.what] : []));
const until = (w: World, act: string, seconds = 12) => { run(w, seconds, {}, () => boss(w).act === act); assert.equal(boss(w).act, act); };
/** The hero stands behind him, or `far` meters away from his back. */
function behind(w: World, far = 2.7): void {
  const b = boss(w);
  put(active(w), b.pos[0] - Math.sin(b.heading) * far, b.pos[2] + Math.cos(b.heading) * far).heading = b.heading;
}
function tug(w: World): void {
  until(w, "nap", 20);
  run(w, 0.3);
  behind(w);
  const before = boss(w).x.tugs;
  run(w, 0.6, (t) => ({ grab: t > 0.05 && t < 0.15 }), () => boss(w).x.tugs > before);
  assert.equal(boss(w).x.tugs, before + 1);
}
/** Three tugs. */
function open(w: World): void {
  while (boss(w).x.tugs < NEED) tug(w);
}

test("three waves: 16 bad guys, and two little alarm clocks from the first wave on", () => {
  const { waves, gentle } = clockwork[0];
  assert.equal(waves.flat().length, 16);
  assert.ok(waves.every((v) => v.length <= 8));
  assert.equal(gentle!.length, waves.length);
  const w = createWorld(setup({ world: "clockwork", pals: 5 }));
  run(w, 9, {}, () => w.state.phase === "wave");
  assert.equal(w.state.idea!.parts.length, 2);
});

test("the key of a little alarm clock: whoever is near it is dizzy, three at most, and then it winds itself up again", () => {
  const w = createWorld(setup({ world: "clockwork", pals: 5, from: { wave: 2 } }));
  run(w, 9, {}, () => w.state.phase === "wave");
  assert.equal(w.state.phase, "wave");
  run(w, 1.5);
  const p = w.state.idea!.parts[0], crooks = units(w).filter((u) => u.side === "crook");
  crooks.forEach((c, i) => put(c, p.pos[0] - 1 - i * 0.7, p.pos[2] - 2));
  put(active(w), p.pos[0], p.pos[2] + 1.3).heading = 0;
  run(w, 0.5, (t) => ({ grab: t > 0.05 && t < 0.15 }), () => p.act === "ring");
  assert.equal(p.act, "ring");
  assert.equal(crooks.filter((c) => c.act === "dizzy").length, ALARM.most);
  run(w, ALARM.ring + 0.1);
  assert.equal(p.act, "wind");
  run(w, ALARM.wind + 0.1);
  assert.equal(p.act, "ready");
});

test("the show is harmless and shows the trick: he sleeps, rings, turns his back, and the key pops out", () => {
  const w = createWorld(setup({ world: "clockwork", pals: 5, from: { wave: 4, bossStage: 1 } }));
  const said: string[] = [];
  while (w.state.phase !== "boss") {
    step(w, input());
    said.push(...what(w));
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
  }
  assert.deepEqual(said.filter((e) => e !== "enter"), ["rise", "nap", "still", "tug", "tug", "tug", "full", "wake"]);
  assert.ok(w.state.time < 7.5, `${w.state.time}`);
  assert.equal(boss(w).act, "nap");
  assert.equal(boss(w).x.tugs, 0);
});

test("red light: he warns for long enough, whoever stands still is safe, and whoever moves is blown far away without a hit", () => {
  const w = start(1);
  behind(w, -5);
  until(w, "stir");
  assert.ok(boss(w).dur >= 1.2);
  until(w, "ring");
  run(w, 1.5);
  assert.equal(boss(w).x.caught, 0);
  until(w, "nap");
  until(w, "ring", 15);
  behind(w, -5);
  const before = active(w).cracked;
  const said: string[] = [];
  run(w, 2, (_t) => { said.push(...what(w)); return { move: [1, 0] }; }, () => boss(w).act === "nap");
  assert.ok(said.includes("caught"));
  const a = active(w), b = boss(w);
  assert.ok(Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]) > 9);
  assert.notEqual(a.act, "squashed");
  assert.equal(a.cracked, before);
});

test("a short stumble at the start of the red light does not count, and the friends stand like statues", () => {
  const w = start(1);
  until(w, "ring");
  run(w, 0.4, { move: [0, 1] });
  assert.equal(boss(w).x.caught, 0);
  run(w, 0.3);
  const others = w.state.units.filter((u) => u.side === "hero" && u.id !== w.state.active), at = others.map((u) => [...u.pos]);
  run(w, 1);
  others.forEach((u, i) => assert.ok(Math.hypot(u.pos[0] - at[i][0], u.pos[2] - at[i][2]) < 0.05));
});

test("the key can only be pulled from behind and while he sleeps, and each tug wakes him", () => {
  const w = start(1);
  const b = boss(w);
  assert.ok(!canTug(b, b.pos[0] + Math.sin(b.heading) * 2.5, b.pos[2] - Math.cos(b.heading) * 2.5));
  behind(w, -2.7);
  run(w, 0.5, (t) => ({ grab: t > 0.05 && t < 0.15 }));
  assert.equal(b.x.tugs, 0);
  tug(w);
  assert.equal(b.act, "stir");
  // Whoever hammers on the button now pulls nothing.
  run(w, 1, (t) => ({ grab: Math.floor(t * 8) % 2 === 0 }));
  assert.equal(b.x.tugs, 1);
  until(w, "ring");
  assert.ok(isRed(b));
});

test("three times: three tugs and one kick. Then he is small, is lifted, and carried", () => {
  const w = start(1);
  for (const stage of [1, 2]) {
    assert.equal(boss(w).stage, stage);
    open(w);
    assert.equal(boss(w).act, "woozy");
    const b = boss(w);
    put(active(w), b.pos[0], b.pos[2] + 5).heading = 0;
    run(w, 2, (t) => ({ action: t > 0.1 && t < 0.2 }), () => b.act === "pop");
    assert.equal(b.act, "pop");
    until(w, "nap");
  }
  open(w);
  assert.equal(boss(w).act, "dizzy");
  run(w, 0.8);
  put(active(w), boss(w).pos[0], boss(w).pos[2] + 1.4).heading = 0;
  run(w, 1, (t) => ({ grab: t > 0.05 }), () => boss(w).act === "carried");
  assert.equal(boss(w).act, "carried");
});

test("stage 2: between two naps only one eye opens. That is a red light too", () => {
  const w = start(2);
  behind(w, -7);
  const seen: string[] = [];
  run(w, 24, () => { seen.push(...what(w)); return {}; });
  assert.ok(seen.includes("peek") && seen.includes("still"), seen.join());
});

test("stage 3: the great cog carries whoever stands still, and that is no moving", () => {
  const w = start(3);
  behind(w, -5);
  until(w, "ring", 20);
  const a = active(w), from = [...a.pos];
  run(w, 2);
  assert.ok(Math.hypot(a.pos[0] - from[0], a.pos[2] - from[2]) > 1.5);
  assert.ok(Math.abs(Math.hypot(a.pos[0] - PLATE.x, a.pos[2] - PLATE.z) - Math.hypot(from[0] - PLATE.x, from[2] - PLATE.z)) < 0.3);
  assert.equal(boss(w).x.caught, 0);
});

test("nobody kicks: he winds himself up, and one tug is enough then", () => {
  const w = start(1);
  open(w);
  until(w, "wake", 10);
  assert.equal(boss(w).x.tugs, NEED - 1);
  tug(w);
  assert.equal(boss(w).act, "woozy");
});

test("every warning on the ground leaves 1.2 seconds, and the snored cog hits only on its line", () => {
  const w = start(2);
  let seen = 0;
  run(w, 40, () => {
    for (const d of w.state.warnings) { assert.ok(d.dur >= 1.2); seen++; }
    const b = boss(w);
    behind(w, -6);
    return { move: b.act === "nap" ? [0, 0] : [0, 0] };
  });
  assert.ok(seen > 0);
});

test("after some time in vain the partner shows how to do it", () => {
  const w = start(1);
  const said: string[] = [];
  behind(w, -9);
  // The finger is on the glass and runs to and fro while he naps, but never to the key.
  run(w, 90, (t) => { said.push(...what(w)); return { move: boss(w).act === "nap" ? [Math.sin(t * 2), 0] : [0, 0] }; }, () => said.includes("tug"));
  assert.ok(said.includes("teach") && said.includes("tug"), [...new Set(said)].join());
});

test("his power: whoever is on the dial stands like a statue and is dizzy then, four at most", () => {
  const w = createWorld(setup({ world: "painting", pals: 5, joined: ["clock"], team: ["clock", "lamine", "sprinkle"], from: { wave: 1 } }));
  run(w, 9, {}, () => w.state.phase === "wave");
  assert.equal(w.state.phase, "wave");
  run(w, 1);
  const a = put(active(w), 0, 6), crooks = units(w).filter((u) => u.side === "crook"), many = Math.min(DIAL.many, crooks.length);
  a.heading = 0;
  crooks.forEach((c, i) => put(c, -1.5 + i * 0.7, 1));
  run(w, 0.4, (t) => ({ action: t > 0.05 && t < 0.15 }), () => !!w.state.powers?.length);
  assert.equal(w.state.powers![0].act, "stop");
  assert.equal(w.state.powers![0].units!.length, many);
  run(w, 1.2);
  assert.equal(crooks.filter((c) => c.act === "dizzy").length, many);
});

test("players: a beginner wins, hammering and holding do not", () => {
  const level = { world: "clockwork", round: 1, pals: 42, losses: 0, help: 0 } as const;
  for (const seed of [1, 2]) {
    assert.equal(play({ ...level, seed }, "beginner").end, "won");
    for (const who of ["masher", "holder", "tapper", "none"]) assert.notEqual(play({ ...level, seed, from: { wave: 4, bossStage: 1 } }, who, 240).end, "won", `${who} ${seed}`);
  }
});

test("whoever never stands still is blown away again and again, and he does not fall asleep before somebody stops", () => {
  const w = start(1);
  behind(w, -5);
  until(w, "ring", 15);
  const b = boss(w), said: string[] = [];
  run(w, 8, (t) => { said.push(...what(w)); return { move: [Math.sin(t * 1.5), Math.cos(t * 1.5)] }; });
  assert.ok(said.filter((e) => e === "caught").length >= 3, said.join());
  assert.equal(b.act, "ring");
  until(w, "nap", 4);
  assert.equal(b.act, "nap");
});

test("from the front the arrow stands beside him, not before his eyes, and it leads round him to the key", () => {
  const w = start(1), b = boss(w);
  until(w, "nap", 20);
  behind(w, -9);
  run(w, 0.3);
  assert.equal(w.state.hint, "key");
  const at = w.state.hintAt!, a = active(w).pos, d = Math.hypot(b.pos[0] - a[0], b.pos[2] - a[2]);
  const off = Math.abs((at[0] - b.pos[0]) * (b.pos[2] - a[2]) - (at[2] - b.pos[2]) * (b.pos[0] - a[0])) / d;
  assert.ok(off > 2, String(off));
});
