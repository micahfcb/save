import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, GameEvent, V3 } from "../src/contract.ts";
import { createWorld } from "../src/sim/index.ts";
import { CURTAIN, NET, SHADOW, focus, go, projection } from "../src/sim/shadows.ts";
import { flatDist, partnerOf, setAct, type World } from "../src/sim/world.ts";
import { wolfie as signs } from "../src/ui/bosses/wolfie.ts";
import { LENSES, SCREEN_HALF, SCREEN_Z, TRAP } from "../src/worlds/shadowstage.ts";
import { active, crook, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: Boss["stage"] = 1) => {
  const w = createWorld(setup({ world: "shadowstage", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const eventOf = (name: string) => ({ e }: { e: GameEvent }) => e.type === "boss" && e.what === name;
const grab = (t: number) => ({ grab: t < 0.12 });

function stepToward(w: World, p: V3): { move: [number, number] } {
  const [x, , z] = active(w).pos, dx = p[0] - x, dz = p[2] - z, d = Math.hypot(dx, dz);
  return { move: d > 0.4 ? [dx / d, -dz / d] : [0, 0] };
}
function atLamp(w: World): void {
  const b = w.state.boss!, f = focus(b.parts![b.x.lamp].pos);
  put(active(w), f[0], f[2]);
}
function mateAtLamp(w: World): void {
  const b = w.state.boss!, f = focus(b.parts![b.x.other].pos);
  put(partnerOf(w)!, f[0], f[2]);
}

test("the same lamp makes a larger shadow when the actor moves closer", () => {
  const lamp = LENSES[0];
  const far = projection(lamp, [lamp[0], 0, -2.5]);
  const near = projection(lamp, focus(lamp));
  assert.ok(near.height > far.height * 2);
  assert.equal(near.x, lamp[0]);
  assert.equal(projection(lamp, [lamp[0], 0, lamp[2] + 1.2]).height, 0);
  assert.equal(projection(lamp, [20, 0, 4.25]).height, 0);
  assert.equal(projection(lamp, [20, 0, 4.25]).x, SCREEN_HALF);
});

test("the harmless introduction shows a shadow growing and the trap closing", () => {
  const w = createWorld(setup({ world: "shadowstage", pals: 5, from: { wave: 3, bossStage: 1 } }));
  let show = 0;
  const log = run(w, 10, () => {
    if (w.state.phase === "bossIntro") show += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.ok(show > 5 && show < 6.1);
  for (const name of ["grow", "scare", "flee", "trap"]) assert.ok(log.all.some(eventOf(name)), name);
  assert.equal(w.state.boss!.x.mask, 1);
});

test("walking up to the lamp scares Wolfie with no button press", () => {
  const w = start(), b = w.state.boss!;
  const approach = run(w, 8, () => stepToward(w, focus(b.parts![0].pos)), () => b.act === "flinch");
  assert.ok(approach.all.some(eventOf("scare")));
  assert.equal(b.parts![SHADOW].pos[2], SCREEN_Z);
  assert.ok(b.x.size0 > b.x.need);
  const caught = run(w, 4, {}, () => b.act === "trap");
  assert.ok(caught.all.some(eventOf("trap")));
  assert.equal(b.x.mask, 0);
  assert.equal(b.parts![NET].act, "shut");
  assert.deepEqual(b.pos, TRAP);
});

test("the next stage's lamp moves on a rail with its focus", () => {
  const w = start(2), b = w.state.boss!, lamp = b.parts![0], from = lamp.pos[0];
  run(w, 1.3);
  assert.ok(Math.abs(lamp.pos[0] - from) > 2.6);
  assert.equal(lamp.pos[2], LENSES[0][2]);
  assert.equal(focus(lamp.pos)[0], lamp.pos[0]);
  assert.equal(b.parts![1].act, "hidden");
});

test("the final stage combines two large silhouettes when the curtain is open", () => {
  const w = start(3), b = w.state.boss!, curtain = b.parts![CURTAIN], mate = partnerOf(w)!;
  run(w, 2.1, () => {
    atLamp(w);
    put(mate, -15, 13);
    return {};
  });
  assert.equal(b.act, "prowl");
  assert.ok(b.x.size0 < b.x.need);
  assert.equal(b.x.fill, 0);
  go(curtain, "closed", 8);
  b.x.curtain = 0;
  run(w, 1.7, () => { atLamp(w); mateAtLamp(w); return {}; });
  assert.equal(b.x.fill, 0);
  assert.ok(b.x.size0 + b.x.size1 > b.x.need);
  go(curtain, "open", 5.5);
  b.x.curtain = 1;
  const log = run(w, 3, () => {
    atLamp(w);
    mateAtLamp(w);
    return {};
  }, () => b.act === "flinch");
  assert.ok(log.all.some(eventOf("scare")));
  run(w, 4, {}, () => b.act === "dizzy");
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.15, grab);
  assert.equal(b.act, "carried");
});

test("if no partner can cast, one large shadow can finish the last stage", () => {
  const w = start(3), b = w.state.boss!;
  w.state.partner = null;
  const log = run(w, 6.5, () => { atLamp(w); return {}; }, () => b.act === "flinch");
  assert.ok(log.all.some(eventOf("scare")));
  assert.equal(b.x.size1, 0);
  assert.ok(b.x.size0 >= b.x.need);
});

test("a large shadow cancels a swipe warning while it is still safe to move", () => {
  const w = start(), b = w.state.boss!;
  run(w, 13, {}, () => b.act === "warn");
  assert.equal(w.state.warnings.length, 1);
  assert.ok(w.state.warnings[0].dur >= 1.2);
  const log = run(w, 1.5, () => { atLamp(w); return {}; });
  assert.ok(log.all.some(eventOf("scare")));
  assert.ok(!log.all.some(eventOf("swipe")));
  assert.equal(w.state.warnings.length, 0);
});

test("the wave's shadow stuns only crooks in the projection lane", () => {
  const [x, , z] = focus(LENSES[0]);
  const w = stage(x, z, { world: "shadowstage" });
  const c = crook(w, "shield", x, z - 3);
  const far = crook(w, "shield", x + 4.5, z - 3);
  for (const u of [c, far]) setAct(u, "rest", 99);
  const log = run(w, 3, {}, () => c.act === "dizzy");
  assert.ok(log.all.some(eventOf("caught")));
  assert.equal(c.act, "dizzy");
  assert.equal(far.act, "rest");
});

test("the playable shadow gathers a compact group through a shield", () => {
  const w = stage(0, 16, { team: ["wolfie", "lamine"] });
  const a = crook(w, "shield", 0, 12), b = crook(w, "shield", 1.37, 11.7), c = crook(w, "shield", -1.37, 11.7);
  const far = crook(w, "shield", 5.2, 11.7);
  for (const u of [a, b, c, far]) setAct(u, "rest", 99);
  setAct(a, "hunt");
  a.heading = Math.PI;
  const log = run(w, 0.8, t => ({ action: t < 0.1 }), () => w.state.powers?.some(s => s.act === "loom") ?? false);
  const shot = w.state.powers?.find(s => s.act === "loom");
  assert.ok(shot);
  assert.deepEqual(new Set(shot.units), new Set([a.id, b.id, c.id]));
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "hit" && e.hits === 3));
  const gap = flatDist(b.pos, c.pos);
  run(w, 0.35);
  assert.ok(flatDist(b.pos, c.pos) < gap);
  assert.equal(far.act, "rest");
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
