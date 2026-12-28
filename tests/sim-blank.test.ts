import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { active, partnerOf, type World } from "../src/sim/world.ts";
import { blank as signs } from "../src/ui/bosses/blank.ts";
import { PUDDLES } from "../src/worlds/coloringbook.ts";
import { input, put, run, setup } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "coloringbook", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const SAFE: [number, number] = [0, 17];
/** He steps into this puddle. */
function dip(w: World, n: number): void {
  const p = w.state.boss!.parts!.find((q) => q.id === `paint-${n}`)!;
  put(active(w), p.pos[0], p.pos[2]);
  run(w, 0.05);
}
/** And touches him. */
function touch(w: World): string {
  const b = w.state.boss!;
  run(w, 8, () => input(), () => ["still", "walk"].includes(b.act));
  put(active(w), b.pos[0], b.pos[2] + 1.4);
  run(w, 0.05);
  const act = b.act;
  put(active(w), ...SAFE);
  return act;
}
function kickHim(w: World): void {
  const b = w.state.boss!;
  put(active(w), b.pos[0], b.pos[2] + 4).heading = 0;
  run(w, 4, (t) => ({ action: t > 0.4 && t < 0.5, camera: 0 }), () => b.act === "hurt");
  assert.equal(b.act, "hurt");
}
const settle = (w: World, act: string) => { const b = w.state.boss!; put(active(w), ...SAFE); run(w, 12, () => input(), () => b.act === act); assert.equal(b.act, act); };
const colorIn = (w: World, n: number) => { dip(w, n); assert.equal(touch(w), "color"); };

test("the show is harmless, short, and shows paint and touch", () => {
  const w = createWorld(setup({ world: "coloringbook", pals: 5, from: { wave: 3, bossStage: 1 } })), seen = new Set<string>();
  let long = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") long += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  for (const what of ["enter", "dip", "color", "fuss"]) assert.ok(seen.has(what), `${what} of ${[...seen].join()}`);
  assert.ok(long < 6.1, `${long}`);
});
test("two, three, then four colours, each time a kick, and he is dizzy", () => {
  const w = start(1), b = w.state.boss!, floods: number[] = [];
  const look = () => { for (const e of w.state.events) if (e.type === "boss" && e.what === "flood") floods.push(e.stage); };
  colorIn(w, 1); colorIn(w, 2); settle(w, "glad"); kickHim(w); look();
  run(w, 1.9); assert.equal(b.stage, 2);
  assert.deepEqual([b.x.c1, b.x.c2], [0, 0]);
  for (const n of [3, 1, 2]) colorIn(w, n);
  settle(w, "glad"); kickHim(w); look(); run(w, 1.9); assert.equal(b.stage, 3);
  dip(w, 1); assert.equal(touch(w), "color");
  dip(w, 2); assert.equal(b.x.paint, 2);
  dip(w, 3); assert.equal(b.x.paint, 4, "star and drop make the leaf");
  assert.equal(touch(w), "color");
  colorIn(w, 3);
  settle(w, "scrub");
  kickHim2(w);
  colorIn(w, 2); settle(w, "glad"); kickHim(w); look();
  run(w, 1.9);
  assert.equal(b.act, "dizzy");
  assert.deepEqual(floods, [1, 2, 3]);
  assert.deepEqual([b.x.c1, b.x.c2, b.x.c3, b.x.c4], [1, 1, 1, 1]);
});
/** The kick against the sponge. */
function kickHim2(w: World): void {
  const b = w.state.boss!, had = b.x.part;
  put(active(w), b.pos[0], b.pos[2] + 4).heading = 0;
  run(w, 3, (t) => ({ action: t > 0.4 && t < 0.5, camera: 0 }), () => b.act === "fuss");
  assert.equal(b.act, "fuss");
  assert.equal(b.x[`c${had}`], 1);
}
test("without a kick he washes one colour off, once", () => {
  const w = start(3), b = w.state.boss!;
  dip(w, 2); dip(w, 3); assert.equal(touch(w), "color");
  colorIn(w, 1); colorIn(w, 2); settle(w, "scrub");
  const n = b.x.part;
  run(w, 4.1);
  assert.equal(b.x[`c${n}`], 0);
  assert.equal(b.x.washed, 1);
});
test("the paint that he does not need does nothing: a leaf in round two", () => {
  const w = start(2), b = w.state.boss!;
  dip(w, 4); assert.equal(touch(w), "no");
  assert.equal(b.x.paint, 0);
  dip(w, 1); dip(w, 4); assert.equal(b.x.paint, 4, "the last puddle counts");
});
test("a ball in vain does nothing, and touching him without paint neither", () => {
  const w = start(1), b = w.state.boss!;
  run(w, 3, () => ({ action: true, camera: 0 }), () => b.stage > 1);
  assert.equal(b.stage, 1);
  assert.notEqual(touch(w), "color");
});
test("the sign names a puddle that helps, and points at it", () => {
  for (const stage of [1, 2, 3] as const) {
    const w = start(stage), b = w.state.boss!;
    for (let i = 0; i < stage + 1; i++) {
      settle(w, "still"); run(w, 0.1);
      const h = String(w.state.hint), n = ["", "heart", "star", "drop", "leaf"].indexOf(h.split("-")[1]);
      assert.match(h, /^(dip|mix)-/);
      assert.deepEqual(w.state.hintAt, b.parts!.find((p) => p.id === `paint-${n}`)!.pos);
      if (h.startsWith("dip")) assert.equal(b.x[`c${n}`], 0);
      dip(w, n);
      if (h.startsWith("mix")) { put(active(w), ...SAFE); settle(w, "still"); run(w, 0.05); assert.match(String(w.state.hint), /^mix-/); dip(w, Number(b.x.goal)); assert.equal(b.x.paint, 4); }
      assert.equal(touch(w), "color");
      if (stage === 3 && i === 2) { settle(w, "scrub"); kickHim2(w); }
    }
    settle(w, "glad");
    assert.equal(w.state.hint, "glad");
  }
});
test("after a long time in vain the partner colours one part", () => {
  const w = start(1), b = w.state.boss!;
  b.x.vain = b.x.due + 1;
  put(active(w), ...SAFE);
  run(w, 14, (t) => input({ move: [Math.sin(t * 4) * 0.4, 0] }), () => b.act === "color");
  assert.equal(b.act, "color");
  assert.ok(partnerOf(w));
});
test("the white-out is warned long enough, and washes the paint off the hero", () => {
  const w = start(2), b = w.state.boss!;
  dip(w, 1);
  const a = active(w);
  put(a, 0, 12); b.x.rest = 0;
  run(w, 6, () => input(), () => b.act === "aim");
  assert.ok(w.state.warnings.length >= 1 && w.state.warnings.every((x) => x.dur >= 1.2));
  run(w, 2.2);
  assert.equal(b.x.paint, 0);
});
test("in the waves: paint first, then a touch makes them slip", () => {
  const w = createWorld(setup({ world: "coloringbook", pals: 5 }));
  while (w.state.phase !== "wave") step(w, input());
  run(w, 1.2);
  const p = w.state.idea!.parts![0], c = w.state.units.find((u) => u.side === "crook")!;
  put(active(w), p.pos[0], p.pos[2]); run(w, 0.05);
  assert.equal(w.state.idea!.x.paint, 1);
  assert.equal(p.act, "dry");
  put(active(w), c.pos[0] + 1, c.pos[2]); run(w, 0.05);
  assert.equal(c.act, "dizzy");
});
test("every hint has at most four words, and there is one for every shape", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4, h.line);
  assert.equal(PUDDLES.length, 3);
});
