import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { MAGNO_MOUTHS, MAGNO_PADS, magnoMagnet, magnoPole, magnoPosition, magnoTarget } from "../src/sim/bosses/magno.ts";
import { turnHero } from "../src/sim/caught.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { magno as signs } from "../src/ui/bosses/magno.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const world = { world: "magnetlab" } as const;
const start = (bossStage: 1 | 2 | 3 = 1) => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const told = (l: ReturnType<typeof run>, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);
const place = (w: World, p: V3) => put(active(w), p[0], p[2]);
function toward(w: World, p: V3) {
  const u = active(w);
  if (flatDist(u.pos, p) <= 0.23) return input();
  return input({ move: [0, 0.91], camera: headingOf(p[0] - u.pos[0], p[2] - u.pos[2]) });
}
function side(w: World, sign: number) {
  place(w, w.state.boss!.parts![sign === 1 ? 0 : 1].pos);
  step(w, input());
}
function solve(w: World) {
  const b = w.state.boss!;
  if (b.act === "dizzy") return toward(w, b.pos);
  if (!["steer", "stuck", "reverse"].includes(b.act)) return input();
  const i = magnoTarget(b), pole = magnoPole(b, i);
  return toward(w, b.x.charge === pole ? magnoPosition(b, i) : b.parts![pole === 1 ? 0 : 1].pos);
}

test("the demo actually pushes and pulls, and the player starts with no charge or dock", () => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage: 1 } }));
  const l = run(w, 10, {}, () => w.state.phase === "boss");
  assert.ok(told(l, "push") && told(l, "pull"));
  assert.equal(l.all.filter(({ e }) => e.type === "boss" && e.what === "pol").length, 2);
  assert.ok(!told(l, "snap"));
  const b = w.state.boss!;
  assert.equal(b.x.demo, 0);
  assert.equal(b.x.charge, 0);
  assert.equal(b.x.count, 0);
  assert.deepEqual(b.pos, [0, 0, 1.1]);
});

test("physical red and blue pads set opposite signs that remain when the hero leaves", () => {
  const w = start(), b = w.state.boss!;
  assert.deepEqual(b.parts!.slice(0, 2).map((p) => p.id), ["pad-plus", "pad-minus"]);
  for (const sign of [1, -1]) {
    side(w, sign);
    assert.equal(b.x.charge, sign);
    assert.equal(b.parts![sign === 1 ? 0 : 1].act, "lit");
    place(w, [0, 0, 12.8]);
    run(w, 0.62);
    assert.equal(b.x.charge, sign);
  }
});

test("the same stance pushes a matching pole away and pulls an opposite pole closer", () => {
  for (const sign of [1, -1]) {
    const w = start(), b = w.state.boss!, m = magnoMagnet(b, 0), before = m.pos[2];
    side(w, sign);
    place(w, [0, 0, 4.12]);
    const l = run(w, 0.28);
    assert.ok(told(l, sign === 1 ? "push" : "pull"));
    assert.ok((before - m.pos[2]) * sign > 0.5);
    assert.equal(b.parts![5].act, sign === 1 ? "push" : "pull");
    assert.ok(b.x.force > 0.3);
    assert.ok(Math.sign(Math.cos(b.parts![5].heading)) === sign);
  }
});

test("an uncharged player, or a charged player far from the magnet, does not move it", () => {
  const w = start(), b = w.state.boss!, m = magnoMagnet(b, 0);
  const original = [...m.pos];
  place(w, [0, 0, 3]);
  run(w, 2.6, (t) => ({ action: t % 0.3 < 0.06, grab: t % 0.6 < 0.07 }));
  assert.deepEqual(m.pos, original);
  side(w, 1);
  run(w, 3);
  assert.deepEqual(m.pos, original);
  assert.equal(b.parts![5].act, "off");
});

test("the opposite pole can pull Magno fully into the refrigerator", () => {
  const w = start(), b = w.state.boss!;
  side(w, -1);
  place(w, [0, 0, -2.2]);
  const log = run(w, 10, () => toward(w, magnoPosition(b, 0, 1)), () => b.act === "snap");
  assert.ok(told(log, "pull") && told(log, "snap"));
  assert.equal(b.x.docked, 1);
  assert.equal(b.x.count, 1);
  run(w, 0.43);
  assert.ok(b.x.door > 0.35);
  assert.ok(b.parts!.slice(7).some((p) => p.act === "spit"));
});

test("the second act flips only after physical travel, then a new sign is able to push", () => {
  const w = start(2), b = w.state.boss!;
  run(w, 1.0);
  assert.equal(b.x.pole0, 1);
  assert.equal(b.x.flipped, 0);
  const l = run(w, 12, () => solve(w), () => b.act === "reverse");
  assert.ok(told(l, "reverse"));
  assert.equal(b.x.pole0, -1);
  assert.equal(b.x.charge, 1);
  const still = [...b.pos];
  run(w, 0.19);
  assert.deepEqual(b.pos, still);
  const end = run(w, 27, () => solve(w), () => b.stage === 3);
  assert.ok(told(end, "pol") && told(end, "snap"));
  assert.equal(b.stage, 3);
});

test("the final pads move and both independently guided magnets must dock", () => {
  const w = start(3), b = w.state.boss!, r = [...b.parts![0].pos] as V3;
  assert.ok(magnoMagnet(b, 1).pos[0] - magnoMagnet(b, 0).pos[0] > 2.5);
  run(w, 0.92);
  assert.ok(flatDist(r, b.parts![0].pos) > 0.22);
  assert.equal(b.x.need, 2);
  assert.equal(b.x.pole0, 1);
  assert.equal(b.x.pole1, -1);
  const one = run(w, 36, () => solve(w), () => b.x.count === 1);
  assert.ok(told(one, "snap"));
  assert.notEqual(b.act, "dizzy");
  const some = b.x.docked;
  assert.ok(some === 1 || some === 2);
  const two = run(w, 37, () => solve(w), () => b.act === "dizzy");
  assert.ok(told(two, "snap"));
  assert.equal(b.x.count, 2);
  assert.equal(b.x.docked, 3);
});

test("a hero swap clears the old hero's charge rather than lending it to the new one", () => {
  const w = start(), b = w.state.boss!;
  side(w, -1);
  const old = active(w).id;
  step(w, input({ swap: true }));
  assert.notEqual(active(w).id, old);
  assert.equal(b.x.actor, active(w).id);
  assert.equal(b.x.charge, 0);
});

test("all checkpoints steer physically and teach the ordinary grab after the last snap", () => {
  for (const from of [1, 2, 3] as const) {
    const w = start(from), b = w.state.boss!;
    const l = run(w, 80, () => solve(w), () => b.act === "dizzy");
    assert.equal(l.all.filter(({ e }) => e.type === "boss" && e.what === "snap").length, 5 - from);
    assert.equal(b.act, "dizzy");
    assert.ok(flatDist(b.pos, MAGNO_MOUTHS[2]) < 3);
    run(w, 10, () => solve(w), () => flatDist(active(w).pos, b.pos) < 0.8);
    run(w, 0.22, { grab: true });
    assert.equal(b.act, "carried");
  }
});

test("wave pads push and pull nearby metal crooks in visibly different directions", () => {
  for (const i of [0, 1]) {
    const w = stage(0, 15, world), p = w.state.idea!.parts![i];
    assert.equal(p.id, i ? "pad-minus" : "pad-plus");
    const c = crook(w, "shield", p.pos[0] + 2.28, p.pos[2]);
    setAct(c, "rest", 99);
    run(w, 1.32);
    const from = c.pos[0];
    place(w, p.pos);
    const l = run(w, 0.16);
    assert.ok(told(l, "pol") && told(l, i ? "pull" : "push"));
    assert.equal(c.act, "dizzy");
    assert.ok((c.pos[0] - from) * (i ? -1 : 1) > 0.46);
  }
});

test("hero power draws a group physically and drops the crooks dizzy", () => {
  const w = stage(0, 13, { ...world, team: ["magno", "lamine", "sprinkle"], joined: ["magno"] });
  const row = [[0, 8], [-2.1, 7.5], [1.9, 6.9], [0, 5.4]].map(([x, z]) => crook(w, "shield", x, z));
  for (const c of row) setAct(c, "rest", 99);
  run(w, 0.05);
  assert.equal(w.state.button, "power");
  const before = row[0].pos[2];
  run(w, 0.21, { action: true });
  const shot = w.state.powers![0];
  assert.equal(shot.act, "draw");
  assert.equal(shot.units?.length, 3);
  assert.ok(row[0].pos[2] > before + 0.7);
  assert.ok(row[0].pos[1] > 0.35);
  run(w, 0.77);
  assert.equal(row.filter((c) => c.act === "dizzy").length, 3);
  assert.equal(row.filter((c) => c.act === "rest").length, 1);
  assert.deepEqual(w.state.powers, []);
});

test("interrupting a draw releases the held crook", () => {
  const w = stage(0, 13, { ...world, team: ["magno", "lamine", "sprinkle"], joined: ["magno"] });
  const c = crook(w, "shield", 0, 9);
  setAct(c, "rest", 99);
  run(w, 0.05);
  run(w, 0.14, { action: true });
  assert.equal(c.act, "carried");
  turnHero(w, active(w));
  run(w, 0.26);
  assert.equal(c.act, "dizzy");
  assert.ok(c.pos[1] < 0.11);
});

test("every Magno sign contains at most four words", () => {
  assert.equal(MAGNO_PADS.length, 2);
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
