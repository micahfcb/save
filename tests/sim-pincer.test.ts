import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, GameEvent } from "../src/contract.ts";
import { createWorld } from "../src/sim/index.ts";
import { dirX, dirZ, distToLine } from "../src/sim/math.ts";
import { BOARD, CHEST, CONCH, PALM, ROCK, SAND, beach, mapHint } from "../src/sim/treasure.ts";
import { setAct, type World } from "../src/sim/world.ts";
import { pincer as signs } from "../src/ui/bosses/pincer.ts";
import { DIGS } from "../src/worlds/treasurecove.ts";
import { active, crook, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: Boss["stage"] = 1) => {
  const w = createWorld(setup({ world: "treasurecove", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const eventOf = (name: string) => ({ e }: { e: GameEvent }) => e.type === "boss" && e.what === name;
const grab = (t: number) => ({ grab: t < 0.12 });

function stand(w: World, index: number): void {
  const g = w.state.boss ?? w.state.idea!;
  const p = g.parts![index].pos;
  put(active(w), p[0], p[2]);
}
function choose(w: World, index: number, duration = 0.76) {
  stand(w, index);
  run(w, 0.04);
  assert.equal(w.state.grabTarget, -2 - index);
  const log = run(w, duration, grab);
  assert.equal(active(w).carries, undefined);
  return log;
}

test("the harmless show reads the map and digs treasure within six seconds", () => {
  const w = createWorld(setup({ world: "treasurecove", pals: 5, from: { wave: 3, bossStage: 1 } }));
  let show = 0;
  const log = run(w, 10, () => {
    if (w.state.phase === "bossIntro") show += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.ok(show > 5 && show < 6.1);
  for (const name of ["read", "dig", "found"]) assert.ok(log.all.some(eventOf(name)), name);
  assert.equal(w.state.boss!.x.read, 0);
});

test("the three bearings really cross at the treasure, without an early treasure hint", () => {
  const g = beach(8);
  assert.equal(mapHint(g)?.hint, "map");
  g.x.read = 1;
  assert.equal(mapHint(g)?.hint, "palm");
  for (let i = PALM; i <= CONCH; i++) {
    const p = g.parts[i], [x, , z] = p.pos, q = DIGS[g.x.treasure];
    assert.ok(distToLine(q[0], q[2], x, z, x + dirX(p.heading) * 25, z + dirZ(p.heading) * 25) < 1e-6);
  }
  g.x.clues = 7;
  assert.deepEqual(mapHint(g), { hint: "cross", at: null });
  g.x.aid = 1;
  assert.deepEqual(mapHint(g), { hint: "dig", at: DIGS[g.x.treasure] });
});

test("map reading enables digging, and walking to markers reveals their clues", () => {
  const w = start(), b = w.state.boss!;
  stand(w, SAND + b.x.treasure);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, null);
  const map = choose(w, BOARD, 0.5);
  assert.ok(map.all.some(eventOf("read")));
  assert.equal(w.state.grabTarget, null);
  for (const [i, clue] of [PALM, ROCK, CONCH].entries()) {
    stand(w, clue);
    const log = run(w, 0.08);
    assert.ok(log.all.some(eventOf("clue")));
    assert.equal(b.x.clues, (1 << (i + 1)) - 1);
  }
  assert.equal(b.x.aid, 0);
});

test("a wrong dig is empty and a correct dig wins the round without a kick", () => {
  const w = start(), b = w.state.boss!;
  choose(w, BOARD, 0.5);
  const miss = (b.x.treasure + 1) % DIGS.length;
  const wrong = choose(w, SAND + miss);
  assert.ok(wrong.all.some(eventOf("empty")));
  assert.equal(b.parts![SAND + miss].act, "empty");
  assert.equal(b.x.open, 0);
  const found = choose(w, SAND + b.x.treasure);
  assert.ok(found.all.some(eventOf("found")));
  assert.equal(b.act, "found");
  assert.equal(b.parts![CHEST].act, "open");
  run(w, 1.6);
  assert.equal(b.stage, 2);
  assert.ok(Math.abs(b.x.turn - Math.PI / 2) < 1e-8);
});

test("the moving rock changes the crossing and leaves a harmless false chest behind", () => {
  const w = start(3), b = w.state.boss!, old = b.x.treasure, oldRock = b.parts![ROCK].pos[0];
  choose(w, BOARD, 0.48);
  const move = run(w, 2, {}, () => b.x.moved === 1 && b.parts![ROCK].act === "clue");
  assert.ok(move.all.some(eventOf("move")));
  assert.notEqual(b.parts![ROCK].pos[0], oldRock);
  assert.notEqual(b.x.treasure, old);
  assert.equal(Math.floor(b.x.treasure / 3), Math.floor(old / 3));
  assert.equal(b.x.fake, old);
  assert.equal(b.x.stale, 1);
  const prank = choose(w, SAND + old);
  assert.ok(prank.all.some(eventOf("false")));
  assert.ok(prank.all.some(eventOf("sneeze")));
  assert.equal(b.parts![CHEST].act, "false");
  assert.equal(w.state.warnings.length, 0);
  choose(w, BOARD, 0.5);
  assert.equal(b.x.stale, 0);
  choose(w, SAND + b.x.treasure);
  run(w, 2, {}, () => b.act === "dizzy");
  run(w, 14);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.15, grab);
  assert.equal(b.act, "carried");
});

test("the opening gives thinking time and finding treasure cancels a cutlass warning", () => {
  const w = start(), b = w.state.boss!;
  choose(w, BOARD, 0.5);
  run(w, 15);
  assert.equal(w.state.warnings.length, 0);
  run(w, 12, {}, () => b.act === "warn");
  assert.equal(b.act, "warn");
  const [warning] = w.state.warnings;
  assert.equal(warning.shape.kind, "line");
  assert.ok(warning.dur >= 1.2);
  const found = choose(w, SAND + b.x.treasure);
  assert.ok(found.all.some(eventOf("found")));
  assert.ok(!found.all.some(eventOf("swing")));
  assert.equal(w.state.warnings.length, 0);
});

test("a late helper first demonstrates the map, then offers the crossing", () => {
  const w = start(), b = w.state.boss!;
  b.x.vain = b.x.due;
  const map = run(w, 6.5, t => ({ move: [t < 0.25 ? 1 : 0, 0] }), () => b.x.read === 1);
  assert.ok(map.all.some(eventOf("teach")));
  assert.ok(map.all.some(eventOf("read")));
  assert.equal(b.x.aid, 0);
  b.x.vain = b.x.due;
  const clue = run(w, 7, t => ({ move: [t < 0.25 ? -1 : 0, 0] }), () => b.x.open === 1);
  assert.ok(clue.all.some(eventOf("teach")));
  assert.ok(clue.all.some(eventOf("found")));
  assert.equal(b.x.aid, 1);
});

test("wave treasure stuns nearby crooks after the same map and dig actions", () => {
  const w = stage(0, 8, { world: "treasurecove" });
  const g = w.state.idea!, p = DIGS[g.x.treasure];
  const c = crook(w, "shield", p[0] + 2.4, p[2]);
  setAct(c, "rest", 99);
  choose(w, BOARD, 0.5);
  const log = choose(w, SAND + g.x.treasure);
  assert.ok(log.all.some(eventOf("caught")));
  assert.equal(c.act, "dizzy");
});

test("the playable crab line scuttles through four crooks and raised shields", () => {
  const w = stage(0, 16, { team: ["pincer", "lamine"] });
  const a = crook(w, "shield", 0, 12.2);
  const b = crook(w, "shield", -1.6, 11.85), c = crook(w, "shield", 1.6, 11.85);
  const d = crook(w, "shield", 0, 8.9), far = crook(w, "shield", 5, 12.2);
  for (const u of [a, b, c, d, far]) setAct(u, "rest", 99);
  setAct(a, "hunt");
  a.heading = Math.PI;
  const log = run(w, 1.35, t => ({ action: t < 0.1 }));
  assert.ok([a, b, c, d].every(u => u.act === "dizzy"), JSON.stringify([a.act, b.act, c.act, d.act]));
  assert.equal(far.act, "rest");
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 4));
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
