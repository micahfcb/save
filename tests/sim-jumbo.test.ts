import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, GameEvent, V3 } from "../src/contract.ts";
import { createWorld } from "../src/sim/index.ts";
import { FULL_ROW, SHORT_ROW } from "../src/sim/runway.ts";
import { setAct, type World } from "../src/sim/world.ts";
import { jumbo as signs } from "../src/ui/bosses/jumbo.ts";
import { FALSE_ROW, RUNWAY } from "../src/worlds/cloudport.ts";
import { active, crook, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: Boss["stage"] = 1) => {
  const w = createWorld(setup({ world: "cloudport", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const eventOf = (name: string) => ({ e }: { e: GameEvent }) => e.type === "boss" && e.what === name;
const grab = (t: number) => ({ grab: t < 0.12 });

function choose(w: World, i: number, p: V3 = w.state.boss!.parts![i].pos, seconds = 0.49) {
  put(active(w), p[0], p[2]);
  run(w, 0.04);
  assert.equal(w.state.grabTarget, -2 - i);
  const log = run(w, seconds, grab);
  assert.equal(active(w).carries, undefined);
  return log;
}

test("the introduction safely lights four lamps and shows a real touchdown", () => {
  const w = createWorld(setup({ world: "cloudport", pals: 5, from: { wave: 3, bossStage: 1 } }));
  let intro = 0;
  const log = run(w, 10, () => {
    if (w.state.phase === "bossIntro") intro += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.ok(intro > 5 && intro < 6.1);
  assert.equal(log.all.filter(eventOf("light")).length, 4);
  assert.equal(log.all.filter(eventOf("land")).length, 1);
  assert.equal(log.all.filter(eventOf("taxi")).length, 1);
  assert.equal(log.all.filter(eventOf("takeoff")).length, 1);
  assert.equal(w.state.boss!.x.next, 0);
});

test("early lamps flash but only far-to-near switching counts", () => {
  const w = start(), b = w.state.boss!;
  const wrong = choose(w, 2);
  assert.ok(wrong.all.some(eventOf("wrong")));
  assert.equal(b.x.next, 0);
  assert.equal(b.x.lit, 0);
  const right = choose(w, 0);
  assert.ok(right.all.some(eventOf("light")));
  assert.equal(b.parts![0].act, "on");
  assert.equal(b.x.next, 1);
});

test("a gust announces one lamp going out and preserves the other lit lamps", () => {
  const w = start(2), b = w.state.boss!;
  choose(w, 0);
  run(w, 7, {}, () => b.act === "aim");
  assert.equal(b.x.out, 0);
  assert.equal(b.parts![0].act, "warning");
  const [warning] = w.state.warnings;
  assert.equal(warning.shape.kind, "line");
  assert.ok(warning.dur >= 1.2);
  choose(w, 1);
  put(active(w), 5, 6);
  const wind = run(w, 2, {}, () => b.x.missing === 0);
  assert.ok(wind.all.some(eventOf("gust")));
  assert.ok(wind.all.some(eventOf("out")));
  assert.equal(b.parts![1].act, "on");
  assert.equal(b.x.lit, 1);
  assert.equal(b.x.next, 0);
  assert.equal(w.state.warnings.length, 0);
  const fix = choose(w, 0);
  assert.ok(fix.all.some(eventOf("light")));
  assert.equal(b.x.next, 2);
});

test("a false signal flashes and leaves the short runway unchanged", () => {
  const w = start(3), b = w.state.boss!;
  assert.equal(b.parts![0].act, "hidden");
  assert.equal(b.x.count, 3);
  const falseLight = choose(w, 4, FALSE_ROW[0], 0.35);
  assert.ok(falseLight.all.some(eventOf("false")));
  assert.equal(b.parts![4].act, "dud");
  assert.equal(b.parts![7].act, "cheat");
  assert.equal(b.x.lit, 0);
  assert.equal(b.x.next, 1);
});

test("three complete runways bring Jumbo from the air down to a normal catch", () => {
  const w = start(), b = w.state.boss!;
  for (const [i, order] of [FULL_ROW, FULL_ROW, SHORT_ROW].entries()) {
    assert.equal(b.stage, i + 1);
    for (const lamp of order) choose(w, lamp);
    assert.equal(b.act, "approach");
    assert.equal(w.state.warnings.length, 0);
    assert.ok(b.pos[1] > 0);
    run(w, 6.2, {}, () => b.act === "dizzy" || (b.stage === i + 2 && b.act === "loop"));
  }
  assert.equal(b.act, "dizzy");
  assert.equal(b.pos[1], 0);
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.16, grab);
  assert.equal(b.act, "carried");
});

test("the partner demonstrates the next lamp when the player needs help", () => {
  const w = start(), b = w.state.boss!;
  b.x.vain = b.x.due;
  b.t = b.dur;
  const log = run(w, 6, t => ({ move: [t < 0.3 ? 1 : 0, 0] }), () => b.x.lit === 1);
  assert.ok(log.all.some(eventOf("teach")));
  assert.ok(log.all.some(eventOf("light")));
  assert.equal(b.x.next, 1);
  run(w, 0.6);
  assert.equal(w.state.warnings.length, 0);
});

test("the tutorial runway lights stun a nearby crook in the waves", () => {
  const [x, , z] = RUNWAY[2];
  const w = stage(x, z, { world: "cloudport" });
  const c = crook(w, "shield", x + 1.75, z);
  setAct(c, "rest", 99);
  assert.equal(w.state.idea!.x.next, 2);
  const log = choose(w, 2, RUNWAY[2]);
  assert.ok(log.all.some(eventOf("caught")));
  assert.equal(c.act, "dizzy");
  assert.equal(w.state.idea!.x.next, 3);
});

test("the suitcase hits crooks in a row and tips before reaching past a lid", () => {
  const w = stage(0, 16, { team: ["jumbo", "lamine"] });
  const a = crook(w, "shield", 0, 12.2), lid = crook(w, "shield", 0, 9.2), behind = crook(w, "shield", 0, 6.2);
  for (const c of [a, lid, behind]) setAct(c, "rest", 99);
  setAct(lid, "hunt");
  lid.heading = Math.PI;
  const log = run(w, 1.4, t => ({ action: t < 0.1 }));
  assert.equal(a.act, "dizzy");
  assert.notEqual(lid.act, "dizzy");
  assert.equal(behind.act, "rest");
  assert.ok(log.all.some(({ e }) => e.type === "ballBlocked" && e.why === "shield"));
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 1));
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
