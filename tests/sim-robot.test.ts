import assert from "node:assert/strict";
import { test } from "node:test";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { kick } from "../src/sim/ball.ts";
import { flip } from "../src/sim/props.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, has, input, put, run, setup, stage, units, type Log } from "./help/sim.ts";

/** The fight has begun: he stands in his strip, and the hero at the ring of card-3, which is up. The others are far away. */
function fight(stage = 1, more = {}): World {
  const w = createWorld(setup({ world: "tin", pals: 42, from: { wave: 3, bossStage: stage }, ...more }));
  while (w.state.phase !== "boss" || w.state.boss!.act !== "stroll") step(w, input());
  if (!w.turnedOn[2]) flip(w, 2);
  for (const u of units(w)) if (u.id !== w.state.active) put(u, 17, 12);
  const b = boss(w);
  put(active(w), 0, 3.8);
  active(w).heading = 0;
  b.pos[0] = 0;
  b.pos[2] = -7.5;
  return w;
}
const boss = (w: World) => w.state.boss!;
const lump = (w: World, i = 2) => boss(w).parts![4 + i];
const did = (l: Log, what: string) => l.all.some((x) => x.e.type === "boss" && x.e.what === what);
const tap = (t: number) => ({ action: t < 0.1 });
const take = (t: number) => ({ grab: t < 0.1 });

test("a wall stops the lava, it cools into a lump, and the kicked lump makes him dizzy", () => {
  const w = fight();
  const l = run(w, 14, {}, () => lump(w).act === "ready");
  assert.ok(did(l, "load") && did(l, "shoot") && did(l, "stick") && did(l, "cool"));
  assert.ok(!l.all.some((x) => x.e.type === "squashed" && x.e.unit === w.state.active), "whoever stands at the ring is safe");
  assert.equal(w.state.props[2].lava, 1);
  assert.equal(w.state.props[2].cool, 1);
  assert.equal(w.state.hint, "lump");
  assert.equal(w.state.button, "kick");
  assert.equal(w.state.target, -8, "the lump has the mark");
  const k = run(w, 3, tap, () => boss(w).act === "dizzy");
  assert.ok(did(k, "back") && did(k, "full"));
  assert.equal(w.state.props[2].lava, 0, "the wall is clean again");
  assert.ok(w.turnedOn[2], "and still stands");
});

test("a second shot burns the lump and the wall, and a new sheet comes later", () => {
  const w = fight();
  const l = run(w, 40, {}, () => boss(w).act === "rest" && lump(w).act === "burnt");
  assert.ok(did(l, "burn"));
  assert.equal(w.state.props[2].lava, 2);
  assert.ok(!w.turnedOn[2], "it stops nothing now");
  put(active(w), 0, 3.8);
  run(w, 0.05);
  assert.notEqual(w.state.prop, "card-3", "there is no ring to pull");
  run(w, 11, () => ({}), () => w.state.props[2].lava === 0);
  assert.equal(lump(w).act, "none");
  put(active(w), 0, 3.8);
  run(w, 0.4);
  assert.equal(w.state.grabs, "grab", "the new sheet can be pulled up");
});

test("a press behind a raised wall never takes the cover away", () => {
  const w = fight();
  const l = run(w, 6, (t) => ({ action: Math.floor(t * 4) % 2 === 0, grab: Math.floor(t * 4) % 2 === 1 }));
  assert.ok(!has(l, "propOff"));
  assert.ok(w.turnedOn[2]);
});

test("a ball at him only clangs, and sprinkles hold his feet and end the shot", () => {
  const w = fight();
  put(active(w), 0, 0);
  active(w).pos[2] = -1.5;
  const l = run(w, 1, tap);
  assert.ok(did(l, "clang"));
  assert.equal(boss(w).x.hits, 0);
  run(w, 8, {}, () => boss(w).act === "aim");
  assert.ok(w.boss!.bomb(w, boss(w).pos[0], boss(w).pos[2], 2));
  assert.equal(boss(w).act, "stuck");
  assert.equal(w.state.warnings.length, 0);
});

test("the high balls leave free ground that a slow player reaches in time", () => {
  let seen = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const w = fight(2, { seed });
    // Two shots come first. The hero stands in the open, far to the side of every wall.
    run(w, 60, () => ({}), () => boss(w).act === "erupt");
    if (boss(w).act !== "erupt") continue;
    seen++;
    const rings = w.state.warnings.filter((d) => d.shape.kind === "ring");
    assert.ok(rings.length >= 1);
    assert.ok(rings.every((d) => d.dur >= 2), "time to see it and to walk");
    const a = active(w);
    const ways = Array.from({ length: 16 }, (_, k) => (k * Math.PI) / 8).filter((h) => !rings.some((d) => covers(d, a.pos[0] + Math.sin(h) * 2.6, a.pos[2] + Math.cos(h) * 2.6)));
    assert.ok(ways.length >= 6, `${ways.length} of 16 ways are free`);
  }
  assert.ok(seen >= 10, `${seen}`);
});

test("three times in jail, and he stays there", () => {
  const w = fight();
  for (let n = 1; n <= 3; n++) {
    assert.equal(boss(w).stage, n);
    w.boss!.jailed(w, -1);
    run(w, 5, {}, () => boss(w).act === "stroll" || w.state.phase === "won");
  }
  assert.equal(w.state.phase, "won");
});

test("in his entrance nobody is hurt, and he shows the whole trick on himself", () => {
  const w = createWorld(setup({ world: "tin", pals: 42, from: { wave: 3, bossStage: 1 } }));
  const l = run(w, 20, {}, () => w.state.phase === "boss");
  for (const what of ["show", "shoot", "stick", "back", "hurt"]) assert.ok(did(l, what), what);
  assert.ok(!has(l, "squashed"));
  assert.equal(w.state.props[0].lava ?? 0, 0);
  assert.ok(w.turnedOn[0] && w.turnedOn[1], "two walls stand");
});

test("a dasher who runs into a raised wall is dizzy, and the wall falls", () => {
  const w = stage(6.4, 6, { world: "tin", pals: 42 });
  if (!w.turnedOn[1]) flip(w, 1);
  const c = crook(w, "dasher", 6.4, -2.5);
  c.act = "flee";
  c.mind.a = 1;
  c.mind.wx = 0;
  c.mind.wz = -1;
  c.mind.speed = 8;
  run(w, 0.6, {}, () => c.act === "dizzy");
  assert.equal(c.act, "dizzy");
  assert.ok(!w.turnedOn[1]);
});

test("a kick at the lump in his entrance changes nothing: it comes back to him once", () => {
  for (const wait of [3.35, 3.45, 3.6, 3.75, 3.85]) {
    const w = createWorld(setup({ world: "tin", pals: 42, from: { wave: 3, bossStage: 1 } }));
    const events: string[] = [];
    const listen = () => {
      for (const e of w.state.events) if (e.type === "boss") events.push(e.what);
    };
    while (w.state.boss?.act !== "show" || boss(w).t < wait) {
      step(w, input());
      listen();
    }
    const l = lump(w, 0);
    put(active(w), l.pos[0], l.pos[2] + 3);
    active(w).heading = 0;
    // He has no mark in the show, so the button would only juggle. Any other ball that comes by must not count either.
    w.shot.heading = 0;
    kick(w, active(w));
    for (let i = 0; i < 60 * 5; i++) {
      step(w, input());
      listen();
    }
    assert.equal(events.filter((e) => e === "back").length, 1, `kick at ${wait} s: ${events.join()}`);
    assert.equal(events.filter((e) => e === "hurt").length, 1);
  }
});

test("a player who switches to the bomb hero, flies near him and presses, makes him stick", () => {
  const w = fight();
  const near = run(w, 0.2, (t) => ({ swap: t < 0.05 }));
  assert.ok(has(near, "swap"));
  assert.equal(active(w).kind, "sprinkle");
  put(active(w), 0, 0);
  let pressed = 0;
  const l = run(w, 12, () => {
    const a = active(w);
    const b = boss(w);
    const x = b.pos[0] - a.pos[0];
    const z = b.pos[2] - a.pos[2];
    const d = Math.hypot(x, z);
    const ready = w.state.button === "bomb" && w.state.target === -1 && pressed === 0;
    if (ready) pressed++;
    return { move: d > 4 ? [x / d, -z / d] : [0, 0], action: ready };
  }, () => boss(w).act === "stuck");
  assert.ok(has(l, "bombThrown"));
  assert.equal(boss(w).act, "stuck");
});

test("friends and the partner keep off a lump that cools, as the camera looks", () => {
  const w = fight();
  run(w, 14, {}, () => lump(w).act === "hot");
  const p = lump(w).pos;
  // The partner and four helpers stand right before it. The rest of the team is still far away.
  const partner = units(w).find((u) => u.id === w.state.partner)!;
  const pals = [partner, ...units(w).filter((u) => u.role === "helper" && u !== active(w) && u !== partner).slice(0, 4)];
  assert.equal(pals.length, 5);
  pals.forEach((u, i) => put(u, p[0] - 0.8 + 0.4 * i, p[2] + 1.2 + 0.4 * i));
  run(w, 1);
  assert.equal(lump(w).act, "hot");
  for (const u of pals) assert.ok(Math.abs(u.pos[0] - p[0]) > 1 || u.pos[2] - p[2] > 3.8 || u.pos[2] < p[2] - 1, `${u.kind} at ${u.pos}, the lump at ${p}`);
});

test("a wall between the hero and the dizzy robot: the hint to grab him comes at once, and stays", () => {
  const w = fight();
  // He has grabbed somebody before, so the hint is learned.
  w.hints.grab.done = 9;
  boss(w).pos[2] = -5;
  run(w, 14, {}, () => lump(w).act === "ready");
  run(w, 3, tap, () => boss(w).act === "dizzy");
  put(active(w), 0, 3.8);
  run(w, 0.05);
  assert.equal(w.state.hint, "grab");
  assert.deepEqual(w.state.hintAt, boss(w).pos);
  put(active(w), 0, -0.5);
  run(w, 0.05);
  assert.equal(w.state.hint, "grab", "also when he has come round the wall");
});

test("whoever only throws bombs: he shakes the third one off and shoots, and the sign asks for the lump", () => {
  const w = fight();
  const p = units(w).find((u) => u.kind === "sprinkle")!, kicker = active(w);
  w.state.active = p.id;
  w.state.partner = kicker.id;
  put(p, 0, 3.8);
  put(kicker, 1.5, 4);
  for (const h of Object.values(w.hints)) h.done = 9;
  const bomb = () => w.boss!.bomb(w, boss(w).pos[0], boss(w).pos[2], 2);
  let stuck = 0;
  const l = run(w, 60, () => {
    if (boss(w).act !== "stuck" && bomb()) stuck++;
    return {};
  }, () => w.state.hint === "lump");
  assert.ok(did(l, "shoot") && did(l, "stick"));
  assert.ok(stuck >= 2, "bombs still hold him");
  assert.equal(w.state.hint, "lump");
});
