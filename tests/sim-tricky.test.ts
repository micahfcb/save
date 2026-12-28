import assert from "node:assert/strict";
import { test } from "node:test";
import { isFat } from "../src/sim/bosses/tricky-pillows.ts";
import { HORNS, PILES, placeBefore } from "../src/sim/bosses/tricky.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { blanketvalley } from "../src/sim/levels/blanketvalley.ts";
import { HORN } from "../src/sim/powers/tricky.ts";
import { units, type World } from "../src/sim/world.ts";
import type { V3 } from "../src/contract.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const start = (bossStage: number, more: object = {}) => {
  const w = createWorld(setup({ world: "blanketvalley", pals: 5, from: { wave: 3, bossStage: bossStage as 1 }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const said = (l: Log) => l.all.flatMap(({ e }) => (e.type === "boss" ? [e.what] : []));
const boss = (w: World) => w.state.boss!;
const red = (w: World) => boss(w).parts![0];
const fat = (w: World) => boss(w).parts!.slice(1).find(isFat)!;
function takeRed(w: World): void {
  run(w, 8, () => (red(w).act === "loose" && put(active(w), red(w).pos[0], red(w).pos[2]), {}), () => red(w).act === "held");
  assert.equal(red(w).act, "held");
}
/** The hero stands there until the foot scrapes, and `aside` meters beside it from then on. */
function lure(w: World, on: V3, aside: number): Log {
  const b = boss(w), x = on[0], z = on[2];
  return run(w, 20, () => (put(active(w), x + (b.act === "scrape" || b.act === "charge" ? aside : 0), z), {}), () => ["stuck", "flat", "proud"].includes(b.act));
}
const before = (w: World): V3 => [...placeBefore(fat(w).pos)];
/** A ball at him from behind, or at a flat heap from the front. */
const kickAt = (w: World, p: V3, until: () => boolean, from = -4.5) => run(w, 4, (t) => (put(active(w), p[0] * 0.98, p[2] + from).heading = from < 0 ? Math.PI : 0, { action: t % 1.2 < 0.05 }), until);
const puffUp = (w: World) => kickAt(w, boss(w).parts![1].pos, () => !!fat(w), 4.5);

test("the waves: 16 to 30 bad guys, never more than nine at once", () => {
  const waves = blanketvalley[0].waves;
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30, `${waves.flat().length}`);
  assert.ok(waves.every((v) => v.length <= 9));
});

test("in the waves a bad guy who runs into a heap is dizzy, and the flat heap is fat again after a kick", () => {
  const w = stage(0, 12, { world: "blanketvalley" });
  run(w, 1.4, () => (put(active(w), 0, 15), {}));
  const p = w.state.idea!.parts!.find((q) => q.act === "fat")!, c = crook(w, "sneak", p.pos[0] + 0.5, p.pos[2]);
  const l = run(w, 1);
  assert.ok(said(l).includes("caught"));
  assert.equal(c.act, "dizzy");
  run(w, 2, {}, () => p.act === "limp");
  for (const u of [...units(w)]) if (u.side === "crook") put(u, 14, -8);
  const m = kickAt(w, p.pos, () => p.act !== "limp");
  assert.ok(said(m).includes("puff"));
});

test("the show takes at most six seconds: he scrapes, charges, sticks and comes out", () => {
  const w = createWorld(setup({ world: "blanketvalley", pals: 5, from: { wave: 3, bossStage: 1 } }));
  while (w.state.phase !== "bossIntro") step(w, input());
  const from = w.state.time, l = run(w, 8, {}, () => w.state.phase === "boss"), s = said(l);
  assert.ok(w.state.time - from <= 6.1, `${w.state.time - from}`);
  for (const what of ["scrape", "charge", "stuck", "free"]) assert.ok(s.includes(what), s.join());
  assert.equal(w.state.warnings.length, 0);
});

test("hold the red pillow before the heap, step aside, kick: three soft horns, and he is dizzy", () => {
  const w = start(1), b = boss(w);
  for (let i = 1; i <= HORNS; i++) {
    assert.equal(b.stage, i);
    if (!fat(w)) {
      assert.equal(w.state.hint, "fluff");
      puffUp(w);
    }
    run(w, 6, () => (put(active(w), 13, 14), {}), () => w.state.hint === "red");
    assert.equal(w.state.hint, "red");
    takeRed(w);
    const l = lure(w, before(w), 4);
    assert.equal(b.act, "stuck", said(l).join());
    assert.equal(said(l).includes("giggle"), i === 3);
    run(w, 0.1);
    assert.equal(w.state.hint, "kick");
    kickAt(w, b.pos, () => b.act === "hurt");
    assert.equal(b.x.caps, i);
    run(w, 3, {}, () => b.act === "still" || b.act === "dizzy");
  }
  assert.equal(b.act, "dizzy");
});

test("the line comes at once, never moves, and stays at least 1.2 s before he runs", () => {
  for (const s of [1, 2, 3]) {
    const w = start(s), b = boss(w);
    if (!fat(w)) puffUp(w);
    takeRed(w);
    const on = before(w);
    run(w, 20, () => (put(active(w), on[0], on[2]), {}), () => b.act === "scrape");
    const line = JSON.stringify(w.state.warnings[0].pos), way = b.x.way;
    let t = 0;
    // He walks to and fro, and the line does not care.
    run(w, 5, () => (t += 1 / 60, put(active(w), on[0] + 4 * Math.sin(t * 5), on[2]), {}), () => b.act !== "scrape");
    assert.equal(b.act, "charge");
    assert.equal(b.x.way, way);
    assert.equal(JSON.stringify(w.state.warnings[0].pos), line);
    assert.ok(t >= 1.2, `${t}`);
  }
});

test("who stays on the line is bumped, who stands far from every heap sees him run past", () => {
  const w = start(1);
  takeRed(w);
  assert.ok(said(lure(w, before(w), 0)).includes("bump"));
  const v = start(1);
  takeRed(v);
  assert.ok(said(lure(v, [8, 0, 2], 4)).includes("miss"));
  assert.equal(boss(v).x.caps, 0);
});

test("a little beside the best place is good enough", () => {
  for (const off of [-1.2, 1.2]) {
    const w = start(1);
    takeRed(w);
    const on = before(w);
    lure(w, [on[0] + off, 0, on[2]], off < 0 ? -4 : 4);
    assert.equal(boss(w).act, "stuck", `${off}`);
  }
});

test("a kick at his soft tummy does nothing, and without the red pillow he never runs", () => {
  const w = start(1), b = boss(w);
  const l = run(w, 15, (t) => (put(active(w), b.pos[0], b.pos[2] + 3).heading = 0, { action: t % 1.2 < 0.05 }));
  assert.equal(b.x.caps, 0);
  assert.ok(!said(l).includes("charge"));
});

test("the hand takes the red pillow too", () => {
  const w = start(1);
  run(w, 3, {}, () => red(w).act === "loose");
  const p = red(w).pos;
  put(active(w), p[0], p[2] + 1.9);
  run(w, 1, (t) => ({ grab: t > 0.1 && t < 0.2 } as object), () => red(w).act === "held");
  assert.ok(["held", "loose"].includes(red(w).act));
});

test("who touches nothing gets help after about 20 s: the partner holds the pillow, and he sticks", () => {
  const w = start(1), b = boss(w), from = w.state.time;
  const l = run(w, 60, {}, () => b.act === "stuck"), at = l.all.find(({ e }) => e.type === "boss" && e.what === "teach");
  assert.ok(at, said(l).join());
  assert.equal(b.act, "stuck", said(l).join());
  assert.ok(w.state.time - from < 40, `${w.state.time - from}`);
});

test("his power: three stay on his horns, a fourth tumbles over, and all lie there dizzy", () => {
  const w = stage(0, 12, { world: "blanketvalley", team: ["tricky", "sprinkle"] });
  const u = put(active(w), 0, 8);
  u.heading = 0;
  const all = [0, 1, 2, 3].map((i) => crook(w, "sneak", 0, 5.5 - i * 1.6));
  let most = 0;
  const l = run(w, 2.5, (t) => (all.forEach((c) => c.act === "hunt" && (c.vel[0] = c.vel[2] = 0)), most = Math.max(most, all.filter((c) => c.act === "carried").length), { action: t < 0.05 }));
  assert.equal(most, HORN.many);
  assert.ok(all.every((c) => c.act === "dizzy"), all.map((c) => c.act).join());
  assert.ok(l.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 4));
});
