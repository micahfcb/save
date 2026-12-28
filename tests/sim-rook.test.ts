import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { active, setAct, type World } from "../src/sim/world.ts";
import { rook as signs } from "../src/ui/bosses/rook.ts";
import { ROOK_FINAL, rookSquare } from "../src/worlds/chessgarden.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

function start(bossStage: 1 | 2 | 3): World {
  const w = createWorld(setup({ world: "chessgarden", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 15, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function select(w: World, cell: number): void {
  const [x, , z] = rookSquare(cell);
  put(active(w), x, z);
  run(w, 0.08);
}
function grab(w: World): void {
  step(w, input({ grab: true }));
  step(w, input());
}
function move(w: World, cell: number, stop: number): void {
  const b = w.state.boss!;
  select(w, cell);
  assert.equal(w.state.grabTarget, -6);
  assert.equal(b.x.to, stop);
  grab(w);
  assert.equal(b.act, "slide");
  run(w, 0.96);
  assert.equal(b.x.cell, stop);
}
function touch(w: World, i: number): void {
  const b = w.state.boss!, [x, , z] = b.parts![i].pos;
  put(active(w), x, z);
  run(w, 0.08);
  assert.equal(w.state.grabTarget, -2 - i);
  grab(w);
}

test("the harmless short introduction shows a move, then a fountain splash", () => {
  const w = createWorld(setup({ world: "chessgarden", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let duration = 0;
  for (let i = 0; i < 900 && w.state.phase !== "boss"; i++) {
    step(w, input());
    if (w.state.phase === "bossIntro") duration += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  assert.equal(w.state.phase, "boss");
  assert.ok(seen.has("roll") && seen.has("splash"), [...seen].join());
  assert.ok(duration < 6.1, String(duration));
});
test("the player can consider a real preview indefinitely and a diagonal does not commit", () => {
  const w = start(1), b = w.state.boss!;
  select(w, 7);
  assert.equal(w.state.grabTarget, null);
  assert.equal(b.parts![4].act, "off");
  select(w, 12);
  assert.equal(b.parts![4].act, "splash");
  assert.deepEqual(b.parts!.slice(7, 11).map((p) => p.act), ["path", "path", "splash", "off"]);
  assert.equal(b.x.to, 14);
  const time = run(w, 24);
  assert.equal(time.warn ?? 0, 0);
  assert.equal(b.x.cell, 11);
  assert.equal(b.x.to, 14);
  assert.equal(b.act, "think");
  move(w, 12, 14);
  run(w, 1.16);
  assert.equal(b.stage, 2);
  assert.equal(active(w).act === "squashed", false);
});
test("a miss moves to the previewed edge and can immediately be redirected", () => {
  const w = start(1), b = w.state.boss!;
  move(w, 10, 10);
  assert.equal(b.stage, 1);
  assert.equal(b.x.splashed, 0);
  assert.equal(b.act, "think");
  move(w, 11, 14);
  run(w, 1.16);
  assert.equal(b.stage, 2);
});
test("the knight hop physically changes the useful stop before the fountain", () => {
  const w = start(2), b = w.state.boss!;
  select(w, 17);
  assert.equal(b.x.to, 19);
  touch(w, 5);
  run(w, 0.28);
  assert.equal(b.parts![2].act, "hop");
  assert.ok(b.parts![2].pos[1] > 0.6);
  run(w, 0.48);
  assert.equal(b.x.knight, 1);
  assert.deepEqual(b.parts![2].pos, rookSquare(19, 0.02));
  select(w, 17);
  assert.equal(b.x.to, 18);
  assert.equal(b.parts![4].act, "blocked");
  move(w, 17, 18);
  assert.equal(b.x.splashed, 0);
  move(w, 13, 8);
  run(w, 1.13);
  assert.equal(b.stage, 3);
});
test("moving the hedge preserves the first fountain and sets up the second splash", () => {
  const w = start(3), b = w.state.boss!;
  move(w, 16, 6);
  run(w, 1.13);
  assert.equal(b.x.splashed, 1);
  assert.equal(b.parts![0].act, "spent");
  select(w, 7);
  assert.equal(b.parts![4].act, "blocked");
  assert.equal(w.state.grabTarget, null);
  touch(w, 6);
  run(w, 0.73);
  assert.equal(b.x.hedge, 1);
  assert.equal(b.parts![0].act, "spent");
  move(w, 7, 8);
  move(w, 13, 13);
  run(w, 1.13);
  assert.equal(b.x.splashed, 3);
  assert.deepEqual(b.pos, ROOK_FINAL);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 0.6);
  run(w, 0.08);
  grab(w);
  assert.equal(b.act, "carried");
});
test("a dead-end edge slide visibly returns and keeps the next fountain reachable", () => {
  const w = start(3), b = w.state.boss!;
  assert.equal(w.state.hint, "rook-line");
  move(w, 22, 24);
  assert.equal(b.act, "reset");
  run(w, 0.8);
  assert.equal(b.act, "think");
  assert.equal(b.x.cell, 21);
  assert.equal(b.x.splashed, 0);
  move(w, 16, 6);
  run(w, 1.13);
  assert.equal(b.x.splashed, 1);
  assert.equal(w.state.hint, "rook-hedge");
});
test("the rook hero crosses a row, reaches shielded crooks, and leaves a distant neighbor alone", () => {
  const w = stage(0, 15, { team: ["rook", "sprinkle", "lamine", "word", "pitch"] });
  const a = active(w);
  const first = crook(w, "shield", 0, 12), second = crook(w, "shield", 0.36, 8.2), distant = crook(w, "shield", 2.8, 9);
  for (const c of [first, second, distant]) setAct(c, "rest", 99);
  step(w, input({ action: true }));
  const phases = new Set<string>();
  const log = run(w, 1.52, () => {
    for (const s of w.state.powers ?? []) phases.add(s.act);
    return {};
  });
  assert.deepEqual([...phases], ["ready", "slide", "skid", "fade"]);
  assert.ok(a.pos[2] < 6.2);
  assert.equal(first.act, "dizzy");
  assert.equal(second.act, "dizzy");
  assert.equal(distant.act, "rest");
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 2));
});
test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
