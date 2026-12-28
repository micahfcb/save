import { test } from "node:test";
import assert from "node:assert/strict";
import { CALLED, Calls, mayPick, powerNext, seeks } from "../src/ui/hud/power.ts";
import { CUT, LEAST, LONGEST, REST, createLines, quiet } from "../src/ui/hud/lines.ts";
import { lampToLight } from "../src/ui/hud/lamp.ts";
import { painting } from "../src/worlds/painting.ts";
import { beside, besideMouth, captionSpot, clearSide, edgePoint, lowSpot, offButtons, signSpot, touches } from "../src/ui/hud/draw.ts";
import { HOLD, createHold, goalsOf, placesOf } from "../src/ui/hud/goal.ts";
import { boxAt, keepOf } from "../src/ui/hud/keep.ts";
import { hitHim, lidNext } from "../src/ui/hud/lid.ts";
import { plantForHim, plantToShow } from "../src/ui/hud/plant.ts";
import { hidden } from "../src/ui/hud/sight.ts";
import type { GameState, Unit, V3, WorldSpec } from "../src/contract.ts";
import { BUTTONS, fromButton, isUpright, toStage, unitFor } from "../src/ui/size.ts";
import { allowVoice, speak } from "../src/ui/voice.ts";
import { ALL_TIPS, BOSS_NAMES, NEWS, NEXT_LETTER, WORLD_NAMES, answered, hintKey, hintLine, hintNow, newsOf, tipFor } from "../src/ui/words.ts";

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
  // An upright window with a mouse has room for the team and the pause button. Other shapes go by their height.
  for (const [w, h] of [[390, 844], [320, 568], [820, 1180]]) assert.ok(w / unitFor(w, h, false) > 105, `${w}x${h}`);
  assert.ok(isUpright({ w: 390, h: 844 }) && !isUpright({ w: 844, h: 390 }) && !isUpright({ w: 800, h: 800 })); assert.equal(unitFor(800, 800, false), 800 / 107.7);
});
test("an upright screen maps fingers to the turned stage", () => {
  const stage = { w: 844, h: 390, ratio: 3, turned: true };
  assert.deepEqual(toStage(390, 0, stage), [0, 0]); assert.deepEqual(toStage(0, 844, stage), [844, 390]);
});
test("no line has more than four words", () => {
  const lines = [...Object.values(WORLD_NAMES), ...Object.values(BOSS_NAMES), ...ALL_TIPS.map((t) => t.line), ...NEXT_LETTER, ...["move", "kick", "grab", "spin", "letGo", "swap", "rescue", "lantern", "lure", "dodge", "jump", "door", "nose", "wall", "tab", "pull", "mouth", "ring", "raise", "cover", "lump", "pepper", "candy", "thread"].map((h) => hintLine(h, "kick")!)];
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
  const state = (id: string, act: string, parts: object[], grabs = "none") => ({ phase: "boss", button: "kick", grabs, boss: { id, act, pos: [0, 0, 0], parts } }) as unknown as GameState;
  const word = state("word", "apart", [part("b", "charge", 9), part("o", "roll", 2), part("s1", "tangled", 5), part("s2", "tangled", 5.7)]);
  assert.deepEqual(goalsOf(word, [0, 0, 0]).map((g) => [g.key, g.face, !!g.hot]), [["b", "letter-b", true]], "only who comes next, and he attacks");
  word.boss!.x = { lit: 1 }; assert.deepEqual(goalsOf(word, [0, 0, 0]).map((g) => g.key), ["b", "o"]); word.boss!.x = { lit: 2 }; assert.deepEqual(goalsOf(word, [0, 0, 0]).map((g) => g.key), ["b", "s1"]);
  const in_ = (s1: string, s2: string) => placesOf(state("word", "apart", [part("b", "jailed", 0), part("o", "jailed", 0), part("s1", s1, 0), part("s2", s2, 0)]).boss!);
  assert.deepEqual([in_("sway", "jailed"), in_("jailed", "sway"), in_("jailed", "jailed")], [[0, 1, 3, 2], [0, 1, 2, 3], [0, 1, 2, 3]], "the S who went in first has the first place");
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

test("a later round shows what is new, and only when the boss begins with it", () => {
  const s = (id: string, round: number, stage: number) => ({ setup: { round }, boss: { id, stage } }) as unknown as GameState, line = (id: string, round: number, stage: number) => newsOf(s(id, round, stage))?.line ?? null;
  for (const id of ["ghost", "word", "pitch", "robot"]) { for (const stage of [1, 2, 3]) assert.equal(line(id, 1, stage), null); assert.ok(line(id, 2, 3) && line(id, 3, 3) && line(id, 2, 3) !== line(id, 3, 3)); }
  assert.equal(line("ghost", 2, 1), null); assert.match(line("ghost", 2, 2)!, /two times/); assert.equal(line("word", 2, 2), null); assert.match(line("pitch", 2, 1)!, /big balls/);
  const old = new Set(ALL_TIPS.filter((t) => !Object.values(NEWS).includes(t as never)).map((t) => t.line)); for (const n of Object.values(NEWS)) assert.ok(!old.has(n.line), n.line);
  // After a loss by it, the first tip is the new thing, and the old ones follow.
  assert.equal(tipFor("ball", 0, s("pitch", 2, 1)).sign, "pitch-2"); assert.equal(tipFor("ball", 1, s("pitch", 2, 1)).sign, "back"); assert.equal(tipFor("poke", 0, s("pitch", 2, 1)).sign, "away"); assert.equal(tipFor("swoop", 0, s("ghost", 2, 1)).sign, "lamp");
});
test("in the tin town the same hint has other words, and the bomb hero is asked to switch at a lump", () => {
  const s = (world: string, phase: string) => ({ setup: { world }, phase }) as unknown as GameState;
  assert.deepEqual([hintKey("tab", s("popup", "boss")), hintKey("tab", s("tin", "wave")), hintKey("tab", s("tin", "boss")), hintKey("kick", s("tin", "boss"))], ["tab", "ring", "raise", "kick"]);
  assert.equal(hintNow({ hint: "lump", button: "bomb", partner: 2, boss: null }), "swap"); assert.equal(hintNow({ hint: "lump", button: "kick", partner: 2, boss: null }), "lump");
  assert.deepEqual([tipFor("lava", 0).sign, tipFor("lava", 1).sign, tipFor("rock", 0).sign], ["cover", "lump", "away"]);
});
test("nothing of the display lies over the belly of the robot, the lane or a lump", () => {
  const project = (p: V3) => ({ x: 640 + p[0] * 40, y: 400 + p[2] * 30 - p[1] * 40, seen: true }), parts = [{ id: "shot", act: "fly", pos: [0, 1, 0] }, { id: "lump1", act: "ready", pos: [3, 1, -3] }, { id: "lump2", act: "none", pos: [9, 1, 0] }];
  const s = (act: string) => ({ phase: "boss", boss: { id: "robot", act, pos: [0, 0, -8], heading: 0, size: 1, parts }, warnings: [{ pos: [0, 0, -7], shape: { kind: "line", to: [0, 0, 5], w: 1.6 } }] }) as unknown as GameState;
  const keep = keepOf(s("aim"), project); assert.equal(keep.length, 10, "the glass, one lump, and eight pieces of the lane"); assert.deepEqual(keepOf(s("dizzy"), project), []);
  const lump = boxAt([3, 1, -3], 0.62, project)!, u = 7, at = project([3, 1, -3]);
  const spot = signSpot(at, (lump.right - lump.left) / 2 + 1.5 * u, keep, 640, 1280, 800, u, null); assert.ok(spot);
  const dish = spot.mode === "up" ? { left: spot.x - 9 * u, right: spot.x + 9 * u, top: spot.y - 28 * u, bottom: spot.y - 11 * u } : spot.mode === "right" ? { left: spot.x + 11 * u, right: spot.x + 28 * u, top: spot.y - 9 * u, bottom: spot.y + 9 * u } : { left: spot.x - 28 * u, right: spot.x - 11 * u, top: spot.y - 9 * u, bottom: spot.y + 9 * u };
  assert.ok(keep.every((k) => !touches(k, dish)));
  assert.equal(signSpot(at, 30, [{ left: 0, right: 1280, top: 0, bottom: 800 }], 640, 1280, 800, u, null), null, "without a free place there is no sign");
});

test("the caption is never cut off and never over the buttons, wherever the hero flies", () => {
  for (const half of [60, 140, 175]) for (let from = 0; from <= 1280; from += 80) for (let c = 0; c <= 1280; c += 20) {
    const hero = { left: c - 55, right: c + 55, top: 600, bottom: 800 }, x = captionSpot(from, half, hero, 15, 880);
    assert.ok(x - half >= 15 && x + half <= 880, `${half} ${from} ${c}: ${x}`);
    if (hero.left - 15 >= 2 * half || 880 - hero.right >= 2 * half) assert.ok(x + half <= hero.left || x - half >= hero.right, `over the hero: ${half} ${from} ${c}`);
  }
  assert.equal(captionSpot(300, 60, null, 15, 880), 300);
});

test("the sock: a pepper needs a ball, and each way to lose has a tip of its own", () => {
  assert.equal(hintNow({ hint: "pepper", button: "bomb", partner: 2, boss: null }), "swap"); assert.equal(hintNow({ hint: "pepper", button: "kick", partner: 2, boss: null }), "pepper");
  assert.equal(hintNow({ hint: "nose", button: "bomb", partner: 2, boss: null }), "swap", "her bombs do nothing to the nose of the word"); assert.equal(hintNow({ hint: "nose", button: "kick", partner: 2, boss: null }), "nose");
  assert.ok(answered("propOff").includes(hintLine("pepper", "kick")!) && answered("taste").includes(hintLine("pepper", "kick")!));
  for (const by of ["bite", "spit"]) assert.deepEqual([tipFor(by, 0).sign, tipFor(by, 1).sign], ["away", "pepper"]); assert.match(tipFor("pop", 0).line, /hole/); assert.equal(tipFor("pop", 0).sign, "hole"); assert.equal(tipFor("pop", 1).sign, "pepper");
});

test("the sock in rounds 2 and 3: sprinkles, the thread, and the yarn ball at the right hole", () => {
  const s = (round: number, stage: number) => ({ setup: { round, world: "felt" }, phase: "boss", boss: { id: "sock", stage } }) as unknown as GameState;
  assert.equal(newsOf(s(1, 3)), null); assert.deepEqual([newsOf(s(2, 1))?.film, newsOf(s(3, 1))?.film], ["candy", "thread"]);
  assert.equal(hintKey("pull", s(3, 1)), "thread"); assert.equal(hintKey("pull", { ...s(3, 1), setup: { world: "popup" } } as never), "pull");
  assert.ok(answered("yum").includes(newsOf(s(2, 1))!.line) && answered("thread").includes(newsOf(s(3, 1))!.line), "the film says the same words as the hint");
  for (const by of ["bite", "spit"]) assert.deepEqual([tipFor(by, 0, s(2, 1)).sign, tipFor(by, 1, s(2, 1)).sign, tipFor(by, 0, s(3, 1)).sign], ["candy", "away", "thread"]);
  assert.deepEqual([tipFor("pop", 0, s(2, 3)).sign, tipFor("pop", 1, s(2, 3)).sign, tipFor("pop", 0, s(2, 2)).sign, tipFor("pop", 0, s(1, 3)).sign], ["yarn", "hole", "hole", "hole"]);
});

test("a turned friend does not hide the pepper that a kick would send to the sock now", () => {
  const props = [{ id: "a", kind: "pepper", pos: [6, 0, 0], r: 1 }, { id: "b", kind: "pepper", pos: [2, 0, 6], r: 1 }] as never;
  const see = (prop: string | null, on = 1, more = {}) => plantForHim({ phase: "boss", prop, props: [{ id: "a", on: 1, left: 1 }, { id: "b", on, left: on }], boss: { id: "sock", act: "look", pos: [0, 0, 0], x: { wide: 1 } }, ...more } as never, { props })?.id ?? null;
  assert.equal(see("b"), "b"); assert.equal(see(null), null, "from here no kick would send one, so the friend goes first"); assert.equal(see("b", 0), null, "not ripe"); assert.equal(see("b", 1, { boss: { id: "robot" } }), null); assert.equal(see("b", 1, { phase: "wave" }), null);
});

test("the story of the pepper waits for a ripe one near the hero with a crook in its way", () => {
  const props = [{ id: "p", kind: "pepper", pos: [0, 0, 0], r: 1 }] as never, yarn = [{ id: "y", look: "yarn", pos: [0, 0, -4], turn: 0, shape: { kind: "round", r: 1.3 }, h: 2 }] as never;
  const s = (on: number, at: V3, act = "idle", phase = "wave") => ({ phase, props: [{ id: "p", on, left: on }], units: [{ side: "crook", act, pos: at }] }) as never, see = (x: never, hero: V3 = [0, 0, 5], solids = [] as never) => plantToShow(x, { props, solids }, hero)?.id ?? null;
  assert.equal(see(s(1, [0.5, 0, -8])), "p"); assert.equal(see(s(0, [0.5, 0, -8])), null, "not ripe"); assert.equal(see(s(1, [8, 0, -2])), null, "beside its way"); assert.equal(see(s(1, [0, 0, -8]), [0, 0, 12]), null, "too far from the hero");
  assert.equal(see(s(1, [0, 0, -8]), [0, 0, 5], yarn), null, "a ball of yarn between them"); assert.equal(see(s(1, [0, 0, -8], "dizzy")), null); assert.equal(see(s(1, [0, 0, -8], "idle", "boss")), null);
});

test("the goalie: the tip after a loss is the trick until a gong has rung, and a slap has its own", () => {
  const s = (stage: number, hits: number) => ({ setup: { world: "mosaic", round: 1 }, boss: { id: "octopus", stage, x: { hits } } }) as unknown as GameState;
  const two = (by: string, at: GameState) => [tipFor(by, 0, at).sign, tipFor(by, 1, at).sign];
  for (const at of [s(1, 0), s(1, 1), s(2, 0)]) assert.deepEqual(two("slap", at), ["away", "trick"]);
  for (const by of ["throw", "ink"]) { assert.deepEqual(two(by, s(1, 0)), ["trick", "away"], by); for (const at of [s(1, 1), s(2, 0), s(3, 0)]) assert.deepEqual(two(by, at), ["away", "trick"], by); }
  assert.equal(tipFor("ink", 0).sign, "nose", "the ink of the comic keeps its own tip");
  assert.equal(hintLine("goal", "kick"), hintLine("goal", "bomb")); assert.deepEqual(answered("bong"), [hintLine("goal", "kick")]);
  assert.ok(BOSS_NAMES.octopus && WORLD_NAMES.mosaic);
});

test("the lesson with the lid: right after the switch the sign says hit him, and never while the lid is in the way", () => {
  const hero = (x: number, z: number) => ({ id: 2, side: "hero", kind: "sprinkle", act: "idle", pos: [x, 0, z], heading: 0 }) as unknown as Unit;
  const s = (more: object = {}, act = "idle") => ({ setup: { world: "mosaic", round: 1 }, phase: "wave", wave: 1, hint: null, hintAt: null, button: "bomb", units: [{ id: 9, side: "crook", kind: "shield", act, pos: [0, 0, 0], heading: 0 }], ...more }) as unknown as GameState;
  const behind = hero(0, 5), before = hero(0, -5); // heading 0 looks to -z
  assert.equal(lidNext(s(), behind).hint, "kick"); assert.deepEqual(lidNext(s(), behind).hintAt, [0, 0, 0]); assert.ok(hitHim(lidNext(s(), behind))); assert.equal(lidNext(s(), before).hint, null);
  assert.equal(lidNext(s({}, "rest"), before).hint, "kick", "a lid that hangs down covers nothing");
  for (const act of ["stuck", "dizzy", "carried", "jailed"]) assert.equal(lidNext(s({}, act), behind).hint, null, act);
  for (const more of [{ hint: "swap" }, { hint: "dodge" }, { grabs: "grab" }, { wave: 2 }, { phase: "boss" }, { setup: { world: "tin", round: 1 } }]) assert.equal(lidNext(s(more), behind).hint, (more as { hint?: string }).hint ?? null, JSON.stringify(more));
  const far = s({ hint: "move", hintAt: [0, 0, 0] }); assert.equal(lidNext(far, behind), far, "what the rules say goes first"); assert.ok(hitHim(far));
  assert.ok(!hitHim(s({ hint: "move", hintAt: [0, 0, 0], grabs: "toss" })), "there the arrow shows from where to throw"); assert.ok(!hitHim(s({ hint: "move" })));
});

test("the film of the goalie on an upright screen hides neither the goal nor the hero nor the switch button", () => {
  const w = 390, h = 844, u = w / 108, goal = { left: 90, right: 300, top: 180, bottom: 440 };
  let last: ReturnType<typeof lowSpot> = null, seen = 0;
  for (let x = 20; x <= 370; x += 25) for (let y = 440; y <= 700; y += 20) {
    const hero = { left: x - 30, right: x + 30, top: y, bottom: y + 110 }; last = lowSpot(goal, hero, last, w, h, u);
    if (!last) continue;
    const box = { left: last.right ? w - 47.5 * u : 3.5 * u, right: last.right ? w - 3.5 * u : 47.5 * u, top: last.top, bottom: last.top + 22 * u }; seen++;
    assert.ok(!touches(box, hero) && !touches(box, goal) && !touches(box, { left: w - 53 * u, right: w, top: h - 37 * u, bottom: h }), `${x} ${y}`);
  }
  assert.ok(seen > 200, `a place for ${seen} of 210`);
  const first = lowSpot(goal, null, null, w, h, u)!; assert.deepEqual(lowSpot(goal, null, first, w, h, u), first, "it stays where it is");
});

test("when it is time to shoot, a line about the switch goes in the same frame, however new it is", () => {
  const dt = 1 / 60, SWAP = "Switch, then shoot!", GONG = "Hit the gong!", fresh = () => { const l = createLines(); let n = l.next(dt, SWAP, false); while (!n.begins) n = l.next(dt, SWAP, false); return l; };
  let l = fresh(); assert.deepEqual(l.next(dt, GONG, false, true), { text: GONG, begins: true }); assert.deepEqual(l.next(dt, GONG, false, true), { text: GONG, begins: false }, "it is spoken once");
  l = fresh(); assert.equal(l.next(dt, GONG, false).text, SWAP, "any other hint waits until the line could be read");
  // The gong line rests, because it was just there: the old one goes all the same. The yawn brings it back.
  l = createLines(); l.next(dt, GONG, false, true); l.stop(); let n = l.next(dt, SWAP, false); while (!n.begins) n = l.next(dt, SWAP, false);
  assert.deepEqual(l.next(dt, GONG, false, true), { text: null, begins: false }); l.again(GONG); assert.deepEqual(l.next(dt, GONG, false, true), { text: GONG, begins: true });
  // The switch itself takes "Switch heroes!" away.
  l = fresh(); assert.equal(l.cut(SWAP), true); assert.equal(l.next(dt, null, false).text, null); assert.equal(l.cut(SWAP), false);
});

test("the voice does not wait for the old line when the new one takes its place", () => {
  const g = globalThis as unknown as Record<string, unknown>, said: string[] = [], old = [g.window, g.speechSynthesis, g.SpeechSynthesisUtterance];
  const voices = { getVoices: () => [{ localService: true, lang: "en-US", default: true }], cancel: () => { said.push("-"); }, speak: (x: { text: string }) => { said.push(x.text); } };
  g.speechSynthesis = voices; g.window = { speechSynthesis: voices }; g.SpeechSynthesisUtterance = class { text: string; constructor(text: string) { this.text = text; } };
  try {
    allowVoice(true); speak("Switch, then shoot!"); speak("Grab him!"); assert.deepEqual(said, ["-", "Switch, then shoot!"], "usually it does not talk over itself");
    speak("Hit the gong!", undefined, true); assert.deepEqual(said.slice(2), ["-", "Hit the gong!"]);
  } finally { allowVoice(false); [g.window, g.speechSynthesis, g.SpeechSynthesisUtterance] = old; if (old[0] === undefined) delete g.window; }
});

test("the two large buttons stand on a slant close together, clear of the pause button, and no arrow at the edge lies on one of the three", () => {
  for (const [w, h, fine] of [[1280, 800, true], [1180, 820, true], [844, 390, true], [667, 320, true], [390, 844, false], [1920, 1080, false]] as const) {
    const u = unitFor(w, h, fine), { action: a, grab: g, swap: s } = BUTTONS, gap = (x: { x: number; y: number; r: number }, y: { x: number; y: number; r: number }) => Math.hypot(x.x - y.x, x.y - y.y) - x.r - y.r;
    assert.ok(2 * g.r * u >= 72 && 2 * a.r * u >= 72, `${w} x ${h}: large enough for a thumb`); assert.ok(gap(a, g) >= 1.5 && gap(a, s) >= 4 && gap(g, s) >= 4); assert.ok(g.x < a.x && g.y > a.y && a.x - g.x < g.y - a.y && s.x > a.x && s.y < g.y); assert.ok(h - (g.y + g.r) * u >= 17 * u, "free of the pause button");
    for (let i = 0; i < 200; i++) {
      const [ex, ey] = edgePoint((i / 200) * Math.PI * 2, w, h, { x: 13 * u, top: 25 * u, bottom: 12.5 * u }), [x, y] = offButtons(ex, ey, 9, w, h, u);
      for (const b of ["action", "grab", "swap"] as const) assert.ok(fromButton(b, x, y, w, h, u) > 4.2, `${w} x ${h}: ${b} is free at step ${i}`);
    }
  }
});

test("the picture of a sign never lies below one of the three buttons: it goes to the left, or an arrow shows the place", () => {
  for (const [w, h, fine] of [[1180, 820, true], [844, 390, true], [667, 320, true], [390, 844, false]] as const) {
    const u = unitFor(w, h, fine), seen = new Set<string | null>();
    for (let x = 0; x <= w; x += 2 * u) for (let y = 33 * u; y <= h; y += 2 * u) for (const wanted of ["up", "right", "left"] as const) {
      const side = clearSide(x, y, wanted, w, h, u); seen.add(side); if (!side) continue;
      const [dx, dy] = side === "up" ? [0, -18.5] : [side === "right" ? 13.5 : -13.5, -6.5];
      for (const b of ["action", "grab", "swap"] as const) assert.ok(fromButton(b, x + dx * u, y + dy * u, w, h, u) >= 8 && fromButton(b, x, y - 6 * u, w, h, u) >= 4);
    }
    assert.equal(seen.size, 4); assert.equal(clearSide(w * 0.3, h * 0.6, "up", w, h, u), "up", "away from the buttons nothing changes");
  }
});

test("the hand stops calling for a new power after a while, and calls again in the next level", () => {
  const c = new Calls(), one = {} as GameState, two = {} as GameState;
  let t = 30; const calls = (seconds: number) => { for (const end = t + seconds; t < end; t += 0.05) c.count(t); };
  assert.equal(c.known(one, false), false); calls(CALLED / 2); t += 60; calls(CALLED / 2 - 0.5); assert.equal(c.known(one, false), false, "only what showed counts"); calls(1);
  assert.equal(c.known(one, false), true, "tired"); assert.equal(c.known(two, false), false, "a new try"); assert.equal(c.known(two, true), true); assert.equal(c.known(two, undefined), undefined);
});

test("a new power is shown first, then a tap on a portrait, and never both", () => {
  const s = (more: object) => ({ phase: "wave", wave: 1, phaseT: 5, button: "power", powerBack: 1, target: null, grabs: "none", hint: null, hintAt: null, ...more }) as unknown as GameState;
  const shows = (more: object, known = false) => powerNext(s(more), known).hint, leads = (more: object, known = false, film = false) => seeks(s(more), known, film);
  assert.equal(shows({}), null, "nobody is in reach, so a press would only juggle"); assert.equal(leads({}), true, "an arrow leads to somebody"); assert.equal(leads({ hint: "move" }), true);
  assert.equal(shows({ phaseT: 0.5, target: 7 }), "kick", "at once when it would reach somebody"); assert.equal(leads({ target: 7 }), false, "hand or arrow, never both");
  for (const [more, known, film] of [[{ phaseT: 0.5 }, false, false], [{}, true, false], [{}, false, true], [{ button: "kick" }, false, false], [{ grabs: "toss" }, false, false], [{ hint: "dodge" }, false, false], [{ hint: "move", hintAt: [0, 0, 0] }, false, false]] as const) assert.equal(leads(more, known, film), false, JSON.stringify(more));
  assert.equal(shows({ target: 7 }, true), null, "used once"); assert.equal(shows({ button: "kick", target: 7 }), null, "somebody else is played");
  assert.equal(shows({ hint: "move" }), "move"); assert.equal(shows({ hint: "dodge", target: 7 }), "dodge"); assert.equal(shows({ grabs: "grab", target: 7 }), null);
  assert.equal(mayPick(s({}), true), false, "not in wave 1"); assert.equal(mayPick(s({ wave: 2 }), true), true);
  assert.equal(mayPick(s({ wave: 2 }), false), false, "the power is not learned"); assert.equal(mayPick(s({ wave: 2, button: "kick" }), false), true);
  for (const wave of [1, 2, 3]) for (const button of ["kick", "power"]) for (const known of [true, false]) for (const hint of [null, "swap", "dodge", "kick"]) { const x = powerNext(s({ wave, button, hint, target: 7 }), known); assert.ok(!(x.hint && mayPick(x, known))); }
});
