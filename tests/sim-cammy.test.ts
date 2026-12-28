import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, V3 } from "../src/contract.ts";
import { cammyProjection } from "../src/sim/bosses/cammy.ts";
import { hitHero } from "../src/sim/caught.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { cammy as power } from "../src/sim/powers/cammy.ts";
import { active, flatDist, setAct, type World } from "../src/sim/world.ts";
import { cammy as signs } from "../src/ui/bosses/cammy.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

type Part = NonNullable<Boss["parts"]>[number];
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find(p => p.id === id)!;
const lamps = (w: World) => boss(w).parts!.filter(p => p.id.startsWith("lamp"));
const contrasting = (w: World) => lamps(w).filter((_, i) => i !== boss(w).x.pigment);
function start(bossStage: 1 | 2 | 3, losses = 0, seed = 7): World {
  const w = createWorld(setup({ world: "nightzoo", pals: 5, from: { wave: 3, bossStage }, losses, seed }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function stand(w: World, p: V3, duration = .98): void {
  put(active(w), p[0], p[2]);
  run(w, duration);
}
function fire(w: World, p: Part): void {
  stand(w, p.pos);
  assert.equal(p.act, "lit");
}

test("the partner teaches the whole action without completing a live stage", () => {
  const w = createWorld(setup({ world: "nightzoo", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const shown = run(w, 10, {}, () => w.state.phase === "boss").all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
  for (const event of ["teach", "lamp", "reveal", "pin"]) assert.ok(shown.includes(event), shown.join(","));
  assert.equal(boss(w).x.pins, 0);
  assert.equal(boss(w).x.lights, 0);
  assert.equal(boss(w).x.revealed, 0);
  assert.equal(boss(w).stage, 1);
  assert.equal(w.state.warnings.length, 0);
});

test("a matching glyph blends briefly and never casts a playable shadow", () => {
  for (let seed = 1; seed <= 2; seed++) {
    const w = start(1, 2, seed), b = boss(w), same = lamps(w)[b.x.pigment];
    stand(w, same.pos, .26);
    assert.equal(same.act, "blend");
    assert.equal(b.x.lights, 0);
    assert.equal(part(w, "shadow0").act, "off");
    run(w, 2);
    assert.equal(b.act, "hide");
    assert.equal(same.act, "ready");
    assert.equal(b.x.pins, 0);
  }
});

test("a local contrasting step aims the lamp and projects an actual bow shadow", () => {
  const w = start(1), b = boss(w), lamp = contrasting(w)[0], heading = lamp.heading;
  stand(w, lamp.pos, .20);
  assert.equal(lamp.act, "sweep");
  assert.notEqual(lamp.heading, heading);
  assert.equal(part(w, "shadow0").act, "off");
  run(w, .75);
  assert.equal(lamp.act, "lit");
  const shade = part(w, "shadow0");
  assert.equal(shade.act, "show");
  assert.deepEqual(shade.pos, cammyProjection(lamp.pos, b.pos));
  assert.ok(shade.pos[2] < b.pos[2] - 3);
  assert.ok(Math.abs(shade.pos[2] - part(w, "panel").pos[2]) < 1.5);
  assert.equal(b.x.pins, 0);
  stand(w, shade.pos, .34);
  assert.equal(b.act, "pin");
  assert.equal(b.x.pins, 1);
});

test("the moving chameleon stops at her real location in a contrasting beam", () => {
  const w = start(2, 3), b = boss(w);
  const x = b.pos[0];
  run(w, .4);
  assert.ok(Math.abs(b.pos[0] - x) > .45);
  fire(w, contrasting(w)[0]);
  const stopped = b.pos[0];
  run(w, 4);
  assert.equal(b.pos[0], stopped);
  assert.equal(b.x.revealed, 1);
  stand(w, part(w, "shadow0").pos, .33);
  assert.equal(b.act, "pin");
  run(w, 1.2);
  assert.equal(b.stage, 3);
  assert.equal(b.x.pins, 2);
});

test("the final panel needs two different lamps and a footprint in both shadows", () => {
  const w = start(3, 2), b = boss(w), [first, , last] = contrasting(w);
  fire(w, first);
  stand(w, part(w, "shadow0").pos, .5);
  assert.equal(b.x.revealed, 0);
  assert.equal(b.x.pins, 2);
  stand(w, lamps(w)[b.x.pigment].pos, .5);
  assert.equal(first.act, "lit");
  assert.equal(b.x.revealed, 0);
  fire(w, last);
  const a = part(w, "shadow0").pos, c = part(w, "shadow1").pos;
  const dx = a[0] - c[0], dz = a[2] - c[2], d = Math.hypot(dx, dz);
  assert.ok(d >= .46 && d <= 2.15);
  stand(w, [a[0] + 1.32 * dx / d, 0, a[2] + 1.32 * dz / d], .53);
  assert.equal(b.act, "reveal");
  stand(w, [(a[0] + c[0]) / 2, 0, (a[2] + c[2]) / 2], .36);
  assert.equal(b.act, "pin");
  run(w, 1.5);
  assert.equal(b.act, "dizzy");
  assert.equal(b.x.pins, 3);
});

test("every final pair retains a generous shared standing area on the panel", () => {
  for (let seed = 1; seed <= 4; seed++) {
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
      const w = start(3, 1, seed), b = boss(w), possible = contrasting(w);
      fire(w, possible[i]);
      fire(w, possible[j]);
      const a = part(w, "shadow0").pos, c = part(w, "shadow1").pos, floor = part(w, "panel").pos;
      assert.ok(Math.abs(a[2] - floor[2]) < 1.4 && Math.abs(c[2] - floor[2]) < 1.4);
      assert.ok(flatDist(a, c) <= 2.14);
      stand(w, [(a[0] + c[0]) / 2, 0, (a[2] + c[2]) / 2], .32);
      assert.equal(b.act, "pin");
    }
  }
});

test("holding the lamp or mashing away from it cannot pin Cammy", () => {
  const w = start(1, 3), b = boss(w);
  run(w, 4, t => ({ action: Math.floor(t * 60) % 8 === 0, grab: Math.floor(t * 60) % 7 === 0 }));
  assert.equal(b.x.lights, 0);
  fire(w, contrasting(w)[0]);
  run(w, 12);
  assert.equal(b.act, "reveal");
  assert.equal(b.x.pins, 0);
});

test("wave lamp hits a crook in the aimed cone after an active step", () => {
  const w = stage(0, 14, { world: "nightzoo" }), lamp = w.state.idea!.parts![0];
  const c = crook(w, "sneak", lamp.pos[0], lamp.pos[2] - 3.5);
  const outside = crook(w, "sneak", lamp.pos[0] + 3.8, lamp.pos[2] - 4);
  run(w, 1.4);
  assert.equal(lamp.act, "ready");
  assert.notEqual(c.act, "dizzy");
  put(c, lamp.pos[0], lamp.pos[2] - 3.5);
  put(outside, lamp.pos[0] + 3.8, lamp.pos[2] - 4);
  stand(w, lamp.pos, .25);
  assert.equal(lamp.act, "beam");
  assert.equal(c.act, "dizzy");
  assert.notEqual(outside.act, "dizzy");
});

test("Cammy cannot be targeted while cloaked and ambushes only in physical reach", () => {
  const w = stage(0, 5, { world: "nightzoo" }), a = active(w);
  const front = crook(w, "shield", 0, -.3);
  const side = crook(w, "sneak", -4, -.6);
  setAct(front, "rest", 4);
  w.state.powers = [];
  const use = { by: a.id, kind: "cammy" as const, hits: 0, shots: 0 };
  power.start(w, a, use, front);
  assert.equal(w.state.powers[0].act, "cloak");
  assert.equal(hitHero(w, a, "test"), false);
  run(w, .70);
  assert.ok(a.pos[2] < 1.9);
  assert.equal(front.act, "dizzy");
  assert.notEqual(side.act, "dizzy");
  assert.equal(use.hits, 1);
  run(w, 1);
  assert.equal(a.mind.safe, 0);
});

test("the cloak movement and ambush respect solid geometry", () => {
  const w = stage(0, 12, { world: "nightzoo" }), a = active(w);
  const p = w.spec.solids.find(o => o.id === "drum-2")!.pos;
  put(a, p[0], p[2] + 3.6);
  const c = crook(w, "shield", p[0], p[2] - 2.2);
  const start = [...a.pos] as V3;
  setAct(c, "rest", 4);
  w.state.powers = [];
  const use = { by: a.id, kind: "cammy" as const, hits: 0, shots: 0 };
  power.start(w, a, use, c);
  run(w, .8);
  assert.ok(a.pos[2] > p[2] + 1.5);
  assert.ok(a.pos[2] < start[2] - .3);
  assert.equal(use.hits, 0);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
