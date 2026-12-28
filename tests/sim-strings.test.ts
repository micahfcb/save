import assert from "node:assert/strict";
import { test } from "node:test";
import type { V3 } from "../src/contract.ts";
import { STRING_HANDLES } from "../src/sim/bosses/strings.ts";
import { turnHero } from "../src/sim/caught.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf } from "../src/sim/math.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { strings as signs } from "../src/ui/bosses/strings.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const world = { world: "marionettes" } as const;
const begin = (bossStage: 1 | 2 | 3 = 1) => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const told = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);
const toward = (w: World, p: V3, margin = 0.24) => {
  const a = active(w);
  if (flatDist(a.pos, p) <= margin) return input();
  return input({ move: [0, 0.9], camera: headingOf(p[0] - a.pos[0], p[2] - a.pos[2]) });
};
const follow = (w: World) => {
  const h = w.boss!.hint(w);
  return h?.at && h.hint !== "strings-release" ? toward(w, h.at) : input();
};
const atHandle = (w: World, i: number, z = 0) => put(active(w), STRING_HANDLES[i][0], STRING_HANDLES[i][2] + z);
const back = (i: number): V3 => [STRING_HANDLES[i][0], STRING_HANDLES[i][1], STRING_HANDLES[i][2] + 2];

test("the partner demonstrates a real pull while the actual first act starts clean", () => {
  const w = createWorld(setup({ ...world, pals: 5, from: { wave: 3, bossStage: 1 } }));
  const l = run(w, 10, {}, () => w.state.phase === "boss");
  assert.ok(told(l, "grip") && told(l, "pull") && told(l, "pose"));
  assert.equal(w.state.warnings.length, 0);
  const b = w.state.boss!;
  assert.equal(b.stage, 1);
  assert.equal(b.x.demo, 0);
  assert.equal(b.x.match, 0);
  assert.equal(b.x.handle, -1);
  assert.equal(b.parts![3].act, "sit");
});

test("reaching and backing away physically stretches the cord before letting it settle", () => {
  const w = begin(), b = w.state.boss!, p = b.parts![0];
  const taking = run(w, 5, () => toward(w, STRING_HANDLES[0]), () => b.x.handle === 0);
  assert.ok(told(taking, "grip"));
  assert.ok(["gripped", "pulling"].includes(p.act));
  const from = p.pos[2];
  const pulling = run(w, 5, () => toward(w, back(0)), () => b.x.p0 > 0.8);
  assert.ok(told(taking, "pull") || told(pulling, "pull"));
  assert.equal(p.act, "pulling");
  assert.ok(p.pos[2] > from + 0.46);
  assert.ok(p.pos[2] > STRING_HANDLES[0][2] + 1.3);
  assert.equal(b.parts![3].act, "sit");
  const settle = run(w, 2, {}, () => b.parts![3].act === "matched");
  assert.ok(told(settle, "pose"));
  assert.equal(p.act, "matched");
});

test("a held direction cannot settle the matched pose, and releasing it can", () => {
  const w = begin(), b = w.state.boss!;
  atHandle(w, 0);
  step(w, input());
  run(w, 1.7, () => {
    atHandle(w, 0, 1.91);
    return { move: [0, 0.29], camera: Math.PI };
  });
  assert.equal(b.x.match, 1);
  assert.equal(b.parts![3].act, "sit");
  assert.equal(w.boss!.hint(w)?.hint, "strings-release");
  assert.ok(told(run(w, 0.28), "pose"));
  assert.equal(b.parts![3].act, "matched");
});

test("a later lesson can help a small pull but still requires movement after gripping", () => {
  const w = begin(), b = w.state.boss!;
  b.x.shows = 6;
  atHandle(w, 0, 1.28);
  run(w, 1);
  assert.equal(b.x.handle, 0);
  assert.equal(b.x.didPull, 0);
  assert.equal(b.x.match, 0);
  assert.equal(b.parts![3].act, "sit");
  run(w, 1.4, () => toward(w, back(0)), () => b.parts![3].act === "matched");
  assert.equal(b.parts![3].act, "matched");
});

test("a wrong cord moves the wrong joint and returns without taking an act", () => {
  const w = begin(2), b = w.state.boss!;
  assert.deepEqual([b.x.joint0, b.x.joint1, b.x.joint2], [2, 0, 1]);
  assert.equal(b.parts![3].act, "bow");
  atHandle(w, 0);
  step(w, input());
  run(w, 0.92, () => toward(w, back(0)));
  assert.ok(b.x.p0 > 0.8);
  assert.equal(b.act, "hat");
  run(w, 1.2);
  assert.equal(b.x.match, 0);
  assert.equal(b.stage, 2);
  put(active(w), 0, 11);
  assert.ok(told(run(w, 0.6), "release"));
  assert.equal(b.x.p0, 0);
  assert.equal(b.parts![0].act, "idle");
});

test("the finale needs a physical partner on the complementary cord", () => {
  const w = begin(3), b = w.state.boss!, id = w.state.partner!;
  w.state.partner = null;
  atHandle(w, 2);
  step(w, input());
  run(w, 1, () => toward(w, back(2)));
  run(w, 1);
  assert.ok(b.x.p2 > 0.8);
  assert.equal(b.x.p0, 0);
  assert.equal(b.x.match, 0);
  assert.equal(b.parts![3].act, "hat");
  w.state.partner = id;
  const joined = run(w, 8, {}, () => b.parts![3].act === "matched");
  assert.ok(told(joined, "join") && told(joined, "pose"));
  assert.equal(b.x.helper, id);
  assert.ok(b.x.p0 > 0.8 && b.x.p2 > 0.8);
});

test("either correct finale cord can be played by the hero", () => {
  const w = begin(3), b = w.state.boss!;
  atHandle(w, 0);
  step(w, input());
  assert.equal(b.x.handle, 0);
  run(w, 9, () => toward(w, back(0)), () => b.parts![3].act === "matched");
  assert.equal(b.x.mate, 2);
  assert.equal(b.parts![3].act, "matched");
});

test("waiting partners and buttons alone cannot finish a pose", () => {
  const w = begin(3), b = w.state.boss!;
  const log = run(w, 52, (t) => ({ action: t % 0.19 < 0.05, grab: t % 0.22 < 0.07, swap: t % 1.7 < 0.03 }));
  assert.ok(!told(log, "pose"));
  assert.equal(b.x.match, 0);
  assert.equal(b.parts![3].act, "hat");
});

test("every checkpoint produces the intended poses, curtain and bow before the ordinary catch", () => {
  for (const from of [1, 2, 3] as const) {
    const w = begin(from), b = w.state.boss!;
    let most = 0;
    const log = run(w, 56, () => {
      most = Math.max(most, b.x.curtain);
      return follow(w);
    }, () => b.act === "dizzy");
    assert.equal(log.all.filter(({ e }) => e.type === "boss" && e.what === "pose").length, 4 - from);
    assert.ok(told(log, "curtain") && told(log, "bows"));
    assert.equal(most, 1);
    assert.equal(b.x.curtain, 0);
    assert.equal(b.act, "dizzy");
    run(w, 10, () => follow(w), () => flatDist(active(w).pos, b.pos) < 0.86);
    run(w, 0.22, { grab: true });
    assert.equal(b.act, "carried");
  }
});

test("a wave handle needs a real step back and trips the crook crossing its cord", () => {
  const w = stage(0, 15, world), p = w.state.idea!.parts![0];
  const home = [...p.pos] as V3;
  const c = crook(w, "shield", p.pos[0], p.pos[2] - 2.4);
  setAct(c, "rest", 99);
  run(w, 1.35);
  put(active(w), home[0], home[2] + 0.25);
  const brush = run(w, 0.6, { move: [0, 1], camera: Math.PI });
  assert.ok(!told(brush, "pull"));
  put(active(w), home[0], home[2] + 0.25);
  run(w, 0.22);
  assert.equal(p.act, "ready");
  assert.equal(c.act, "rest");
  const l = run(w, 0.93, () => toward(w, [home[0], 0.9, home[2] + 2.2]));
  assert.ok(told(l, "pull") && told(l, "caught"));
  assert.equal(p.act, "used");
  assert.equal(c.act, "dizzy");
  put(active(w), 0, 15);
  run(w, 5.2);
  assert.equal(p.act, "ready");
  assert.deepEqual(p.pos, home);
});

test("the hero power visibly lifts at most three crooks then drops them dizzy", () => {
  const w = stage(0, 13, { ...world, team: ["strings", "lamine", "sprinkle"], joined: ["strings"] });
  const crooks = [[0, 10], [2.2, 9.2], [-2, 8.3], [0, 6.5]].map(([x, z]) => {
    const c = crook(w, "shield", x, z);
    setAct(c, "rest", 99);
    return c;
  });
  run(w, 0.05);
  assert.equal(w.state.button, "power");
  run(w, 0.22, { action: true });
  const s = w.state.powers![0];
  assert.equal(s.act, "lift");
  assert.equal(s.units?.length, 3);
  assert.equal(crooks.filter((c) => c.act === "carried" && c.pos[1] > 0.75).length, 3);
  run(w, 0.85);
  assert.equal(crooks.filter((c) => c.act === "dizzy").length, 3);
  assert.equal(crooks.filter((c) => c.act === "rest").length, 1);
  assert.deepEqual(w.state.powers, []);
});

test("an interrupted hero lift releases early instead of losing the crook", () => {
  const w = stage(0, 13, { ...world, team: ["strings", "lamine", "sprinkle"], joined: ["strings"] });
  const c = crook(w, "shield", 0, 10);
  setAct(c, "rest", 99);
  run(w, 0.05);
  run(w, 0.12, { action: true });
  assert.equal(c.act, "carried");
  turnHero(w, active(w));
  run(w, 0.27);
  assert.equal(c.act, "dizzy");
  assert.ok(c.pos[1] < 0.11);
});

test("every Master Strings sign has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
