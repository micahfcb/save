import { test } from "node:test";
import assert from "node:assert/strict";
import { CUT, LEAST, LONGEST, REST, createLines, quiet } from "../src/ui/hud/lines.ts";
import { lampToLight } from "../src/ui/hud/lamp.ts";
import { painting } from "../src/worlds/painting.ts";
import { beside, besideMouth, edgePoint } from "../src/ui/hud/draw.ts";
import { HOLD, createHold, goalsOf } from "../src/ui/hud/goal.ts";
import { hidden } from "../src/ui/hud/sight.ts";
import type { GameState, V3, WorldSpec } from "../src/contract.ts";
import { toStage, unitFor } from "../src/ui/size.ts";
import { ALL_TIPS, BOSS_NAMES, WORLD_NAMES, answered, hintLine, hintNow, tipFor } from "../src/ui/words.ts";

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
  const lines = [...Object.values(WORLD_NAMES), ...Object.values(BOSS_NAMES), ...ALL_TIPS.map((t) => t.line), ...["move", "kick", "grab", "spin", "letGo", "swap", "rescue", "lantern", "lure", "dodge", "door", "nose", "wall", "tab", "pull", "mouth"].map((h) => hintLine(h, "kick")!)];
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

test("a crook behind a wall or a lantern is not in view", () => {
  const eye: V3 = [0, 3.5, 7], hero: V3 = [0, 0.4, 0], lamp = (x: number, z: number) => ({ id: "l", kind: "lantern", pos: [x, 0, z] as V3, r: 4 });
  const house = (z: number, h: number) => ({ id: "h", look: "house", pos: [0, 0, z] as V3, turn: 0.4, shape: { kind: "box", w: 4, d: 3 } as const, h });
  const world = (solids: object[], props: object[] = []) => ({ jail: { pos: [30, 0, 0], turn: 0, w: 5, d: 3, h: 4, doorW: 2 }, solids, props }) as unknown as WorldSpec;
  assert.equal(hidden(eye, [0, 0, -9], hero, world([])), false);
  assert.equal(hidden(eye, [0, 0, -9], hero, world([house(-5, 5)])), true); assert.equal(hidden(eye, [4, 0, -4], hero, world([house(-5, 5)])), false);
  assert.equal(hidden(eye, [0, 0, -12], hero, world([house(-3, 0.5)])), false, "he looks over a low thing");
  assert.equal(hidden(eye, [3, 0, -3], hero, world([], [lamp(2.7, -2)])), false, "a thin post in front hides only a part");
  assert.equal(hidden([0, 2.2, 7], [2, 2.0, 1], hero, world([], [lamp(1, 4)])), true, "the head of a lantern near the camera hides him");
});
test("an arrow or a caption steps aside for the hero", () => {
  const hero = { left: 90, right: 110, top: 60, bottom: 90 };
  assert.equal(beside(100, 20, 10, hero, 200), 100); assert.equal(beside(98, 80, 10, hero, 200), 80); assert.equal(beside(103, 80, 10, hero, 200), 120);
  assert.equal(beside(103, 80, 45, hero, 160), 45, "no room on that side"); assert.equal(beside(50, 80, 10, null, 200), 50);
});

test("the arrow keeps to one crook for a while", () => {
  const pick = createHold(), a = (far: number) => ({ key: "a", far }), b = (far: number) => ({ key: "b", far });
  assert.equal(pick([a(8), b(8.1)], 0.1)?.key, "a");
  for (let t = 0.1; t < HOLD - 0.2; t += 0.1) assert.equal(pick([b(2), a(9)], 0.1)?.key, "a", `after ${t} s`);
  assert.equal(pick([b(8), a(9)], 0.5)?.key, "a", "later too, while the other one is not much nearer");
  assert.equal(pick([b(3), a(9)], 0.1)?.key, "b");
  assert.equal(pick([a(5)], 0.1)?.key, "a", "caught, or in view: the next one at once"); assert.equal(pick([], 0.1), null);
  assert.equal(pick([a(5)], 0.1)?.key, "a"); assert.equal(pick([{ key: "b", far: 9, hot: true }, a(5)], 0.1)?.key, "b", "an attack goes first");
});
test("the arrow knows what counts in each fight", () => {
  const part = (id: string, act: string, x: number) => ({ id, act, pos: [x, 0, 0] as V3, heading: 0, t: 0, dur: 0 });
  const state = (id: string, act: string, parts: object[], button = "kick") => ({ phase: "boss", button, boss: { id, act, pos: [0, 0, 0], parts } }) as unknown as GameState;
  const word = state("word", "apart", [part("b", "charge", 9), part("o", "roll", 2), part("s1", "tangled", 5), part("s2", "tangled", 5.7)]);
  assert.deepEqual(goalsOf(word, [0, 0, 0]).map((g) => [g.key, g.face, !!g.hot]), [["b", "letter-b", true], ["s1", "letter-s", false], ["o", "letter-o", false]]);
  assert.deepEqual(goalsOf(state("word", "march", [part("b", "word", 1)]), [0, 0, 0]), []);
  assert.deepEqual(goalsOf(state("word", "apart", [part("b", "dizzy", 1)], "toss"), [0, 0, 0]), [], "his hands are full");
  assert.deepEqual(goalsOf(state("pitch", "tug", [part("flag1", "held", 1), part("flag2", "stuck", 4), part("ball", "none", 0)]), [0, 0, 0]).map((g) => g.face), ["flag"]);
  const gapes = state("pitch", "lying", [part("flag1", "stuck", 1)]); gapes.boss!.x = { mouth: 1 }; assert.deepEqual(goalsOf(gapes, [0, 0, 0]).map((g) => g.key), ["mouth"], "now the ball, not the flag");
});

test("no hint runs on into the sorry or the win", () => {
  assert.deepEqual((["wave", "release", "bossIntro", "boss", "won", "lost"] as const).filter(quiet), ["release", "won", "lost"]);
  const lines = createLines(); assert.equal(lines.next(1, "Grab him!", false).begins, false); assert.equal(lines.next(1, "Grab him!", false).begins, true);
  assert.equal(lines.stop(), true); assert.equal(lines.next(0.1, null, false).text, null); assert.equal(lines.stop(), false);
  assert.equal(lines.next(REST + 1, "Grab him!", false).begins, false); assert.equal(lines.next(1, "Grab him!", false).begins, true, "it may come back later");
});

test("a line goes as soon as it no longer fits", () => {
  const dt = 1 / 60, stands = (after: number, then: (l: ReturnType<typeof createLines>) => void, line: string | null) => {
    const l = createLines(); for (let t = 0; t < after; t += dt) l.next(dt, "Flip the door!", false);
    then(l); let on = 0; while (l.next(dt, line, false).text === "Flip the door!") on += dt; return on;
  };
  assert.ok(stands(0.8, (l) => l.done("Flip the door!"), "Flip the door!") < 0.2, "he has flipped it, and still stands there");
  assert.ok(stands(3, () => {}, "Kick the ball!") < 0.5, "another hint"); assert.ok(stands(0.4, () => {}, null) <= LEAST + dt, "time to read it");
  assert.ok(stands(1, () => {}, "Flip the door!") <= LONGEST, "it never stands there for the whole fight");
  assert.deepEqual(answered("bombThrown"), ["Throw the bomb!"]); assert.ok(answered("kick").includes("Kick the ball!")); assert.ok(answered("propOff").includes("Flip the door!")); assert.deepEqual(answered("jailed"), []);
});
test("whoever holds the bomb switches when only a ball will do", () => {
  const s = (hint: string, id: string, act: string, partner: number | null = 2) => hintNow({ hint, button: "bomb", partner, boss: { id, act } } as never);
  assert.equal(s("mouth", "pitch", "lying"), "swap"); assert.equal(s("kick", "pitch", "drift"), "swap", "his own ball lies there"); assert.equal(s("kick", "word", "stuck"), "swap");
  assert.equal(s("kick", "word", "apart"), "kick"); assert.equal(s("pull", "pitch", "tug"), "pull"); assert.equal(s("mouth", "pitch", "lying", null), "mouth");
});
test("a stand hides somebody only while it is up", () => {
  const world = { jail: { pos: [30, 0, 0], turn: 0, w: 5, d: 3, h: 4, doorW: 2 }, solids: [], props: [{ id: "stand", kind: "tab", pos: [0, 0, 0], r: 1.5, solid: { look: "stand", w: 5.4, d: 1, h: 3, off: null, on: { pos: [0, 0, -4], turn: 0 } } }] } as unknown as WorldSpec;
  const see = (up: boolean) => hidden([0, 3.5, 7], [0, 0, -6], [0, 0, 0], world, 1, () => up);
  assert.equal(see(true), true); assert.equal(see(false), false);
});
test("the Pitch has tips of his own", () => {
  assert.deepEqual([tipFor("poke", 0).sign, tipFor("poke", 1).sign, tipFor("ball", 0).sign], ["away", "pull", "back"]);
});
test("the sign of the open mouth leaves the mouth and the way to it free", () => {
  const w = 844, h = 390, u = 4.2, box = (x: number, half: number, y = 150) => ({ left: x - half, right: x + half, top: y - 30, bottom: y + 30 });
  for (let x = 80; x < w - 80; x += 20) for (const from of [200, 422, 600]) {
    const m = box(x, 60), at = besideMouth(m, from, w, h, u); if (!at) continue;
    const l = at.right ? at.x : at.x - 28 * u, r = at.right ? at.x + 28 * u : at.x;
    assert.ok(r < m.left || l > m.right, `covers the mouth at ${x}`); assert.ok(l >= 0 && r <= w, `leaves the picture at ${x}`);
  }
  assert.equal(besideMouth(box(422, 60), 300, w, h, u)?.right, true, "away from the hero"); assert.equal(besideMouth(box(422, 60), 600, w, h, u)?.right, false);
  assert.equal(besideMouth(box(422, 400), 422, w, h, u), null, "he fills the picture: no sign");
});
