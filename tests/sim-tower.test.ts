import assert from "node:assert/strict";
import { test } from "node:test";
import { CONE } from "../src/sim/bosses/tower.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { wrap } from "../src/sim/math.ts";
import { active, type World } from "../src/sim/world.ts";
import { tower as signs } from "../src/ui/bosses/tower.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "blocks", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const the = (w: World, act: string) => w.state.boss!.parts!.find((p) => p.act === act);
/** Puts the hero `off` radians beside the middle of this block's side, and he kicks at the boss. */
function kickAt(w: World, act: string, off = 0): string[] {
  const b = w.state.boss!, seen: string[] = [];
  run(w, 12, () => input(), () => b.act === "stand" && !!the(w, act) && w.state.ball.state === "ready");
  const h = the(w, act)!.heading + off;
  put(active(w), b.pos[0] + Math.sin(h) * 3.4, b.pos[2] - Math.cos(h) * 3.4).heading = h + Math.PI;
  run(w, 1.2, (t) => {
    for (const e of w.state.events) if (e.type === "boss") seen.push(e.what);
    return { action: t > 0.1 && t < 0.2, camera: 0 };
  }, () => seen.some((s) => s === "out" || s === "laugh"));
  for (const e of w.state.events) if (e.type === "boss") seen.push(e.what);
  return seen;
}
function kickHead(w: World): void {
  const b = w.state.boss!;
  run(w, 3, () => input(), () => b.act === "bare" && w.state.ball.state === "ready");
  put(active(w), b.pos[0], b.pos[2] + 4).heading = 0;
  run(w, 4, (t) => ({ action: t > 0.4 && t < 0.5, camera: 0 }), () => b.act === "hurt");
  assert.equal(b.act, "hurt");
}

test("the show is harmless, short, and shows the trick", () => {
  const w = createWorld(setup({ world: "blocks", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let long = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") long += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.ok(seen.has("sink") && seen.has("mend"), [...seen].join());
  assert.ok(long < 6.1, `${long}`);
});
test("only a kick from the loose side counts", () => {
  for (const off of [Math.PI, Math.PI / 2, -Math.PI / 2, CONE + 0.15]) {
    const w = start(1);
    assert.ok(!kickAt(w, "loose", off).includes("out"), `${off}`);
    assert.equal(w.state.boss!.x.left, 2);
  }
  for (const off of [0, CONE - 0.15, 0.15 - CONE]) assert.ok(kickAt(start(1), "loose", off).includes("out"), `${off}`);
});
test("the glued one only goes boing", () => {
  const w = start(3);
  const seen = kickAt(w, "glued");
  assert.ok(seen.includes("boing") && !seen.includes("out"), seen.join());
  assert.equal(w.state.boss!.x.left, 3);
});
test("the sign and the mark name the loose block, never the glued one", () => {
  for (let seed = 1; seed < 12; seed++) {
    const w = start(3, { seed }), b = w.state.boss!;
    run(w, 6, () => input(), () => b.act === "stand");
    for (const act of ["loose", "glued"]) {
      const h = the(w, act)!.heading;
      put(active(w), b.pos[0] + Math.sin(h) * 3.4, b.pos[2] - Math.cos(h) * 3.4).heading = h + Math.PI;
      const hint = w.boss!.hint!(w)!, there = Math.atan2(hint.at![0] - b.pos[0], -(hint.at![2] - b.pos[2]));
      assert.equal(hint.hint, act === "loose" ? "loose" : "side");
      assert.ok(Math.abs(wrap(there - the(w, "loose")!.heading)) < 0.1);
      assert.equal(w.boss!.spots(w).some((s) => s.sure), act === "loose");
    }
  }
});
test("three rounds: every block out, a kick at the head, then he is dizzy", () => {
  const w = start(1), b = w.state.boss!;
  for (const [i, blocks] of [2, 2, 3].entries()) {
    assert.equal(b.stage, i + 1);
    assert.equal(b.x.left, blocks);
    for (let k = blocks; k > 0; k--) {
      assert.ok(kickAt(w, "loose").includes("out"));
      assert.equal(b.x.left, k - 1);
      // What stands is a row from the ground up.
      assert.deepEqual(b.parts!.map((p) => p.act !== "out" && p.act !== "away"), [0, 1, 2].map((n) => n < k - 1));
    }
    kickHead(w);
    run(w, 2.6, () => input(), () => b.act === "dizzy" || b.act === "still");
  }
  assert.equal(b.act, "dizzy");
});
test("nobody kicks his head: he pulls back one block, not all", () => {
  const w = start(2), b = w.state.boss!;
  while (b.x.left) assert.ok(kickAt(w, "loose").includes("out"));
  run(w, 14, () => input(), () => b.act === "still");
  assert.equal(b.x.left, 1);
  assert.equal(b.stage, 2);
});
test("the warning is at least 1.4 s long, and shorter the lower he is", () => {
  const w = start(1), b = w.state.boss!, long: number[] = [];
  for (let k = 0; k < 2; k++) {
    run(w, 14, () => input(), () => b.act === "tip");
    assert.ok(b.dur >= 1.4);
    const d = w.state.warnings[0];
    assert.ok(d?.shape.kind === "line");
    long.push(Math.hypot(d.shape.to[0] - d.pos[0], d.shape.to[2] - d.pos[2]));
    if (!k) assert.ok(kickAt(w, "loose").includes("out"));
  }
  assert.ok(long[1] < long[0] - 0.8, long.join());
});
test("a little tower falls away from the kicker, and on the bad guy behind it", () => {
  const w = stage(0, 6, { world: "blocks" });
  run(w, 2);
  const p = w.state.idea!.parts![0], c = crook(w, "sneak", p.pos[0], p.pos[2] - 2.4);
  put(active(w), p.pos[0], p.pos[2] + 3).heading = 0;
  run(w, 2, (t) => ({ action: t > 0.05 && t < 0.15, camera: 0 }), () => p.act === "lie");
  assert.equal(p.act, "lie");
  assert.ok(Math.abs(p.heading) < 0.3);
  assert.equal(c.act, "dizzy");
});
test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});

test("the gold mark asks for a closer approach before offering a kick", () => {
  const w = start(1), b = w.state.boss!;
  run(w, 6, () => input(), () => b.act === "stand");
  const h = the(w, "loose")!.heading;
  for (const distance of [8, 4]) {
    put(active(w), b.pos[0] + Math.sin(h) * distance, b.pos[2] - Math.cos(h) * distance);
    assert.equal(w.boss!.hint!(w)!.hint, distance === 8 ? "side" : "loose");
    assert.equal(w.boss!.spots(w).some(s => s.sure), distance === 4);
  }
});
