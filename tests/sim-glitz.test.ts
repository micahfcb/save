import assert from "node:assert/strict";
import { test } from "node:test";
import { LIGHT, PLACES } from "../src/worlds/glitterhall.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { STARS } from "../src/sim/bosses/glitz.ts";
import { glitterhall } from "../src/sim/levels/glitterhall.ts";
import { active, addUnit, setAct, units, type World } from "../src/sim/world.ts";
import { glitz as signs } from "../src/ui/bosses/glitz.ts";
import { input, put, run, setup } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 = 1, more: object = {}) => {
  const w = createWorld(setup({ world: "glitterhall", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const light = (w: World) => (w.state.boss ? w.state.boss.parts![w.state.boss.x.cur] : w.state.idea!.parts![0]);
/** He keeps to the middle of her light, all the time. */
const follow = (w: World, most: number, until: () => boolean, seen: string[] = []) =>
  run(w, most, () => {
    const b = w.state.boss!;
    if (b.act !== "twirl") put(active(w), light(w).pos[0], light(w).pos[2] + 1);
    for (const e of w.state.events) if (e.type === "boss") seen.push(e.what);
    return input();
  }, until);
function kickHer(w: World): void {
  const b = w.state.boss!;
  put(active(w), b.pos[0], b.pos[2] + 3).heading = 0;
  run(w, 3, (t) => ({ action: t > 0.3 && t < 0.4, camera: 0 }), () => b.act === "hurt");
  assert.equal(b.act, "hurt");
}

test("the waves: 20 bad guys, never more than eight at once", () => {
  const all = glitterhall[0].waves;
  assert.equal(all.flat().length, 20);
  assert.ok(all.every((v) => v.length <= 8));
});

test("in the waves: the stars come on only inside the light, and then three have to dance, one with a lid too", () => {
  const w = createWorld(setup({ world: "glitterhall" }));
  while (w.state.phase !== "wave") step(w, input());
  const bad = units(w).filter((u) => u.side === "crook");
  bad.forEach((u, i) => {
    put(u, i % 2 ? 9 : -9, -4 + i);
    setAct(u, "rest", 99);
  });
  const lid = addUnit(w, "crook", "shield", 0, 0, -4);
  setAct(lid, "rest", 99);
  put(active(w), 0, 18);
  run(w, 3);
  const x = w.state.idea!.x;
  assert.equal(x.fill, 0);
  assert.equal(w.state.hint, "light");
  run(w, 6, () => {
    put(active(w), light(w).pos[0], light(w).pos[2]);
    return input();
  }, () => x.done === 1);
  assert.equal(x.done, 1);
  run(w, 1.2);
  assert.equal(units(w).filter((u) => u.side === "crook" && u.act === "dizzy").length, 3);
  assert.equal(lid.act, "dizzy");
});

test("the show: under six seconds, without any danger, the partner twirls her dizzy once, and it leaves nothing behind", () => {
  const w = createWorld(setup({ world: "glitterhall", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let long = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") long += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.ok(["enter", "dance", "twirl", "woozy"].every((a) => seen.has(a)), [...seen].join());
  assert.ok(long < 6.1, `${long}`);
  const b = w.state.boss!;
  assert.deepEqual([b.x.demo, b.x.fill, b.x.who], [0, 0, 0]);
  run(w, 1);
  assert.ok(units(w).every((u) => u.act !== "cheer"), "nobody stands there cheering for ever");
});

test("after a loss she is simply there again", () => {
  const w = createWorld(setup({ world: "glitterhall", pals: 5, losses: 1, from: { wave: 3, bossStage: 1 } }));
  const told: string[] = [];
  while (w.state.phase !== "boss") {
    step(w, input());
    for (const e of w.state.events) if (e.type === "boss") told.push(e.what);
  }
  if (w.state.brief) assert.deepEqual(told, ["rise"]);
  run(w, 0.5);
  assert.equal(w.state.boss!.act, "dance");
});

test("the stars come on while he is in the light, wait while he is outside, and none goes out", () => {
  const w = start();
  const b = w.state.boss!;
  put(active(w), 0, 19);
  run(w, 2);
  assert.equal(b.x.fill, 0);
  follow(w, 2, () => b.x.fill > 0.3);
  const was = b.x.fill;
  assert.ok(was > 0.3);
  put(active(w), light(w).pos[0], light(w).pos[2] + LIGHT + 6);
  run(w, 1);
  assert.equal(b.x.fill, was);
});

test("three dances, three twirls, three kicks, then she can be lifted", () => {
  const w = start();
  const b = w.state.boss!;
  for (const stage of [1, 2, 3]) {
    assert.equal(b.stage, stage);
    const seen: string[] = [];
    follow(w, 40, () => b.act === "woozy", seen);
    assert.equal(b.act, "woozy");
    assert.ok(seen.filter((e) => e === "star").length >= STARS - 1, "every star is told");
    assert.equal(seen.includes("turnback"), stage === 2);
    assert.equal(seen.filter((e) => e === "leap").length, stage === 3 ? 2 : 0);
    kickHer(w);
    run(w, 1.5);
  }
  assert.equal(b.act, "dizzy");
});

test("the twirl: the two go round the middle of the light together, and he is free again after it", () => {
  const w = start();
  const b = w.state.boss!;
  follow(w, 20, () => b.act === "twirl");
  const u = active(w);
  const mid = [...light(w).pos];
  const from = b.x.turnA;
  run(w, 1.9);
  assert.ok(b.x.turnA - from > Math.PI * 4);
  assert.ok(Math.hypot(u.pos[0] - mid[0], u.pos[2] - mid[2]) < 1.6);
  run(w, 1.2, {}, () => b.act === "woozy");
  run(w, 0.6);
  const [x, z] = [u.pos[0], u.pos[2]];
  run(w, 0.5, { move: [0, -1], camera: 0 });
  assert.ok(Math.hypot(u.pos[0] - x, u.pos[2] - z) > 1, "he runs");
});

test("a ball in vain does nothing", () => {
  const w = start(2);
  const b = w.state.boss!;
  run(w, 4, (t) => {
    put(active(w), b.pos[0], b.pos[2] + 4.5).heading = 0;
    b.x.fill = 0;
    return { action: Math.floor(t * 6) % 2 === 0, camera: 0 };
  });
  assert.equal(b.stage, 2);
  assert.notEqual(b.act, "hurt");
});

test("whoever stands still in the light is led along by her in the first dance", () => {
  const w = start();
  const b = w.state.boss!;
  put(active(w), light(w).pos[0], light(w).pos[2]);
  run(w, 12, {}, () => b.act === "twirl");
  assert.ok(b.x.fill > 0.5, `${b.x.fill}`);
});

test("nobody kicks: she has her pose again, and half of the stars stay on", () => {
  const w = start();
  const b = w.state.boss!;
  follow(w, 20, () => b.act === "woozy");
  put(active(w), 0, 19);
  run(w, 14, {}, () => b.act === "dance");
  assert.equal(b.act, "dance");
  assert.equal(b.x.fill, 0.5);
});

test("the light never goes near anything solid", () => {
  for (const p of PLACES) assert.ok(Math.hypot(p[0], p[2]) < 9);
  const s = createWorld(setup({ world: "glitterhall" })).spec.solids;
  for (const p of PLACES) for (const o of s) assert.ok(Math.hypot(p[0] - o.pos[0], p[2] - o.pos[2]) > LIGHT + 1.5, o.id);
});

test("every line has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4, h.line);
  for (const t of Object.values(signs.tips ?? {}).flat()) assert.ok(t.line.split(" ").length <= 4, t.line);
});

test("her power: a ring of sparkle makes three near by dizzy, lids too, and a wall does not stop her", () => {
  const w = createWorld(setup({ world: "glitterhall", pals: 3, team: ["glitz", "lamine"] }));
  while (w.state.phase !== "wave") step(w, input());
  const bad = units(w).filter((u) => u.side === "crook");
  bad.forEach((u) => put(u, 17, 9));
  put(active(w), 0, 10).heading = 0;
  const four = [[-1.5, 4], [1.5, 4], [0, 3], [0, -8]].map(([x, z]) => addUnit(w, "crook", "shield", x, 0, z));
  for (const u of four) setAct(u, "rest", 99);
  run(w, 2, (t) => ({ action: t < 0.05 }));
  assert.deepEqual(four.map((u) => u.act), ["dizzy", "dizzy", "dizzy", "rest"]);
});
