import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, GameEvent } from "../src/contract.ts";
import { createWorld } from "../src/sim/index.ts";
import { TREAT } from "../src/sim/bosses/booboo.ts";
import { flatDist, setAct, type World } from "../src/sim/world.ts";
import { booboo as signs } from "../src/ui/bosses/booboo.ts";
import { PLASTERS, WOUNDS } from "../src/worlds/booclinic.ts";
import { active, crook, has, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: Boss["stage"] = 1) => {
  const w = createWorld(setup({ world: "booclinic", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const eventOf = (name: string) => ({ e }: { e: GameEvent }) => e.type === "boss" && e.what === name;
const grab = (t: number) => ({ grab: t < 0.14 });

function choose(w: World, shape: number, seconds = 1.6) {
  const [x, , z] = PLASTERS[shape];
  put(active(w), x, z);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -2 - shape);
  const log = run(w, seconds, grab);
  assert.equal(active(w).carries, undefined);
  return log;
}

test("the introduction demonstrates one bandage under six seconds without tears", () => {
  const w = createWorld(setup({ world: "booclinic", pals: 5, from: { wave: 3, bossStage: 1 } }));
  let intro = 0;
  const log = run(w, 10, () => {
    if (w.state.phase === "bossIntro") intro += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.ok(intro > 5 && intro < 6.1, String(intro));
  assert.equal(log.all.filter(eventOf("stick")).length, 1);
  assert.equal(w.state.boss!.x.healed, 0);
});

test("a mismatched bandage returns and leaves the pointed wound open", () => {
  const w = start(), b = w.state.boss!;
  const log = choose(w, 1);
  assert.ok(log.all.some(eventOf("wrong")));
  assert.equal(b.x.healed, 0);
  assert.equal(b.parts![1].act, "ready");
  assert.equal(b.parts![3].act, "pointed");
});

test("each matching bandage covers the named wound and earns the bear's hug", () => {
  const w = start(), b = w.state.boss!;
  for (const [i, order] of TREAT.entries()) {
    assert.equal(b.stage, i + 1);
    assert.equal(b.x.count, order.length);
    for (const [count, wound] of order.entries()) {
      assert.equal(b.x.need, wound);
      assert.equal(w.boss!.grab(b.pos[0], b.pos[2], 1, w), null);
      const log = choose(w, WOUNDS[wound].shape);
      assert.ok(log.all.some(eventOf("stick")));
      assert.equal(b.x.healed, count + 1);
      assert.equal(b.parts![3 + wound].act, "covered");
    }
    run(w, 1.2);
  }
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.16, grab);
  assert.equal(b.act, "carried");
  assert.equal(active(w).carries, -1);
});

test("matching the shape cancels the announced tears before they hit", () => {
  const w = start(2), b = w.state.boss!;
  const log = run(w, 12, {}, () => b.act === "cry");
  assert.ok(log.all.some(eventOf("warn")));
  assert.equal(w.state.warnings.length, 1);
  assert.ok(w.state.warnings[0].dur >= 1.2);
  const healed = choose(w, b.x.shape);
  assert.ok(healed.all.some(eventOf("stick")));
  assert.equal(w.state.warnings.length, 0);
  assert.ok(!healed.all.some(eventOf("splash")));
});

test("the partner demonstrates the matching plaster when the player needs help", () => {
  const w = start(2), b = w.state.boss!;
  b.x.vain = b.x.due;
  b.t = b.dur;
  const log = run(w, 6, t => ({ move: [t < 0.3 ? 1 : 0, 0] }), () => b.x.healed === 1);
  assert.ok(log.all.some(eventOf("teach")));
  assert.ok(log.all.some(eventOf("stick")));
  assert.equal(b.x.healed, 1);
});

test("the wave bandages catch a pair near the marked crook and ignore a third", () => {
  const [x, , z] = PLASTERS[1];
  const w = stage(x, z, { world: "booclinic" });
  const a = crook(w, "shield", x, z - 3), b = crook(w, "shield", x + 1, z - 3);
  const far = crook(w, "shield", x + 4, z - 3);
  for (const c of [a, b, far]) setAct(c, "rest", 99);
  const log = choose(w, 1, 0.85);
  assert.ok(log.all.some(eventOf("stick")));
  assert.equal(w.state.idea!.x.caught, 2, JSON.stringify([a.pos, b.pos, far.pos]));
  assert.equal(a.act, "dizzy");
  assert.equal(b.act, "dizzy");
  assert.equal(far.act, "rest");
});

test("the playable bear binds two nearby crooks and wraps over a shield", () => {
  const w = stage(0, 16, { team: ["booboo", "lamine"] });
  const a = crook(w, "shield", 0, 12), b = crook(w, "shield", 1.8, 12);
  const third = crook(w, "shield", -2, 12);
  for (const c of [a, b, third]) setAct(c, "rest", 99);
  setAct(a, "hunt");
  a.heading = Math.PI;
  const log = run(w, 0.8, t => ({ action: t < 0.1 }), () => w.state.powers?.some(p => p.act === "wrap") ?? false);
  assert.ok(has(log, "power"));
  const plaster = w.state.powers?.find(p => p.act === "wrap");
  assert.ok(plaster);
  assert.equal(plaster.units?.length, 2);
  assert.ok(plaster.units!.includes(a.id));
  const pair = plaster.units!.map(id => w.byId.get(id)!);
  const firstGap = flatDist(pair[0].pos, pair[1].pos);
  run(w, 0.25);
  assert.ok(flatDist(pair[0].pos, pair[1].pos) < firstGap);
  assert.ok(pair.every(c => c.act === "dizzy"));
  assert.equal([a, b, third].filter(c => c.act === "dizzy").length, 2);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
