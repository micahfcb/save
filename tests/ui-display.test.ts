import { test } from "node:test";
import assert from "node:assert/strict";
import { CUT, LEAST, REST, createLines } from "../src/ui/hud/lines.ts";
import { lampToLight } from "../src/ui/hud/lamp.ts";
import { painting } from "../src/worlds/painting.ts";
import { edgePoint } from "../src/ui/hud/draw.ts";
import { toStage, unitFor } from "../src/ui/size.ts";
import { ALL_TIPS, BOSS_NAMES, WORLD_NAMES, hintLine, tipFor } from "../src/ui/words.ts";

test("the arrow stands at the edge, on the side of its goal, and never under a thumb", () => {
  const inset = { x: 60, top: 130, bottom: 240 };
  for (let a = -Math.PI; a < Math.PI; a += 0.1) {
    const [x, y] = edgePoint(a, 1280, 800, inset);
    assert.ok(x >= 59.9 && x <= 1220.1 && y >= 129.9 && y <= 560.1, `${a}: ${x}, ${y}`);
    if (Math.abs(Math.sin(a)) > 0.01) assert.equal(Math.sign(x - 640), Math.sign(Math.sin(a)));
  }
  assert.deepEqual(edgePoint(0, 1280, 800, inset), [640, 130]);
});
test("controls keep the size of a hand", () => {
  assert.ok(Math.abs(unitFor(1280, 800, false) * 107.7 - 800) < 1);
  assert.ok(unitFor(844, 390, true) * 25 > 390 * 0.28, "a phone gives the large button more than a quarter of its height");
  assert.equal(unitFor(1180, 820, true), 6.4);
});
test("an upright screen maps fingers to the turned stage", () => {
  const stage = { w: 844, h: 390, ratio: 3, turned: true };
  assert.deepEqual(toStage(390, 0, stage), [0, 0]); assert.deepEqual(toStage(0, 844, stage), [844, 390]);
});
test("no line has more than four words", () => {
  const lines = [...Object.values(WORLD_NAMES), ...Object.values(BOSS_NAMES), ...ALL_TIPS.map((t) => t.line), ...["move", "kick", "grab", "spin", "letGo", "swap", "rescue", "lantern", "lure", "dodge", "door", "nose", "wall", "pull", "mouth"].map((h) => hintLine(h, "kick")!)];
  for (const l of lines) assert.ok(l && l.split(" ").length <= 4, l);
});

test("words of a hint come calmly: never a flicker, never the same line in a loop", () => {
  const lines = createLines(), dt = 1 / 60, said: { at: number; text: string }[] = []; let t = 0, shownSince = 0, was: string | null = null;
  const run = (seconds: number, line: string | null, urgent = false) => { for (let i = 0; i < seconds * 60; i++) { t += dt; const n = lines.next(dt, line, urgent); if (n.begins) said.push({ at: t, text: n.text! }); if (n.text !== was) { if (was) assert.ok(t - shownSince > LEAST - 0.05, `${was} stood ${t - shownSince} s`); was = n.text; shownSince = t; } } };
  for (let i = 0; i < 20; i++) { run(0.1, "A"); run(0.1, "B"); }
  assert.equal(said.length, 0, "a hint that only blinks is not said");
  for (let i = 0; i < 12; i++) { run(1, "A"); run(1, "B"); }
  assert.ok(said.length <= 7, `${said.length} lines in 24 s`);
  for (const text of ["A", "B"]) { const at = said.filter((x) => x.text === text).map((x) => x.at); assert.ok(at.length > 0 && at.every((x, i) => !i || x - at[i - 1] >= REST)); }
  run(20, null); said.length = 0; was = null; const calm = createLines(); let begun = -1; for (let i = 0; i < 180; i++) { const n = calm.next(dt, i < 30 ? "Hold" : "Let go", i >= 30); if (n.begins && n.text === "Let go") begun = i / 60; }
  assert.ok(begun >= CUT && begun < 1.1, `"Let go" cuts in at ${begun} s`);
  run(0.3, "Now!", true); assert.equal(said.length, 1, "an urgent line comes at once");
});

test("the tip after a loss fits what turned the last hero", () => {
  assert.match(tipFor("sack", 0).line, /sack/); assert.match(tipFor("swoop", 0).line, /lantern/); assert.notEqual(tipFor("swoop", 1), tipFor("swoop", 0));
  for (const by of [undefined, null, "whip", "something new"]) assert.doesNotMatch(tipFor(by, 0).line, /sack|lantern/, `${by}`);
});
test("a line may come again at once when the player has just seen why it matters", () => {
  const lines = createLines(); let begun = 0; const run = (t: number, line: string | null) => { for (let i = 0; i < t * 60; i++) if (lines.next(1 / 60, line, false).begins) begun++; };
  run(1, "A"); run(3, null); run(1, "A"); assert.equal(begun, 1); run(1, null); lines.again("A"); run(1, "A"); assert.equal(begun, 2);
});
test("in the dark the sign stands over one lantern, and it does not jump between two", () => {
  const props = painting.props.map((x) => ({ id: x.id, on: 0, left: 0 })), boss = { id: "ghost", pos: [0, 0, 0], solid: 0 } as never;
  const s = { phase: "boss" as const, boss, props, prop: null as string | null, hintAt: null, button: "kick" as const }, at = (x: number, z: number, last: string | null = null) => lampToLight(s, painting.props, [x, 0, z], last)?.id ?? null;
  assert.equal(at(2, 14), "lantern-4"); assert.equal(at(-3, 8, "lantern-4"), "lantern-4", "it stays while the other one is not much nearer"); assert.equal(at(-7, 8, "lantern-4"), "lantern-3");
  s.prop = "lantern-1"; assert.equal(at(2, 14), "lantern-1", "the one that a kick lights now"); s.prop = null;
  props[3].on = 1; assert.equal(at(2, 14), null, "he comes to the hero, who stands in the light"); assert.equal(lampToLight({ ...s, boss: { id: "ghost", pos: [-15, 0, -12], solid: 0 } as never }, painting.props, [-8, 0, -14], null)?.id, "lantern-1", "a light far away helps nobody");
  props[3].on = 0; assert.equal(lampToLight({ ...s, boss: { id: "ghost", pos: [0, 0, 0], solid: 1 } as never }, painting.props, [0, 0, 5], null), null);
});
