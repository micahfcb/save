import assert from "node:assert/strict";
import { test } from "node:test";
import type { Boss, GameEvent, V3 } from "../src/contract.ts";
import { createWorld } from "../src/sim/index.ts";
import { BRACE, FINISH, MILK, TWIST, WEDGE } from "../src/sim/twist.ts";
import { flatDist, partnerOf, setAct, type World } from "../src/sim/world.ts";
import { crumble as signs } from "../src/ui/bosses/crumble.ts";
import { active, crook, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: Boss["stage"] = 1) => {
  const w = createWorld(setup({ world: "cookiecanyon", pals: 5, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const eventOf = (name: string) => ({ e }: { e: GameEvent }) => e.type === "boss" && e.what === name;

function on(w: World, i: number): void {
  const g = w.state.boss ?? w.state.idea!;
  const p = g.parts![i].pos;
  put(active(w), p[0], p[2]);
}
function walkTo(a: V3, p: V3): [number, number] {
  const dx = p[0] - a[0], dz = p[2] - a[2], d = Math.hypot(dx, dz);
  return d > 0.35 ? [dx / d, -dz / d] : [0, 0];
}

function useWedge(w: World): void {
  w.state.partner = null;
  on(w, BRACE);
  run(w, 0.15);
  assert.equal(w.state.boss!.x.brace, WEDGE);
}

test("the safe introduction demonstrates bracing, following the arc, and splitting", () => {
  const w = createWorld(setup({ world: "cookiecanyon", pals: 5, from: { wave: 3, bossStage: 1 } }));
  let show = 0;
  const log = run(w, 10, () => {
    if (w.state.phase === "bossIntro") show += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    return {};
  }, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.ok(show > 5 && show < 6.1);
  for (const name of ["brace", "grip", "arrow", "turn", "split"]) assert.ok(log.all.some(eventOf(name)), name);
  assert.equal(w.state.boss!.x.armed, 0);
});

test("normal Switch leaves the first hero at the brace while the second walks the turn", () => {
  const w = start(), b = w.state.boss!, first = active(w), second = partnerOf(w)!;
  on(w, BRACE);
  run(w, 1.3);
  assert.equal(b.x.brace, first.id);
  assert.equal(b.x.anchor, first.id);
  const next = run(w, 0.3, t => ({ swap: t < 0.1 }));
  assert.ok(next.all.some(({ e }) => e.type === "swap" && e.from === first.id && e.to === second.id));
  assert.equal(w.state.active, second.id);
  assert.equal(b.x.brace, first.id);
  const walk = run(w, 4, () => {
    const target = b.x.grip === second.id ? FINISH : TWIST;
    return { move: walkTo(active(w).pos, b.parts![target].pos) };
  }, () => b.act === "creak");
  assert.ok(walk.all.some(eventOf("turn")));
  assert.ok(flatDist(first.pos, b.parts![BRACE].pos) < 2);
  assert.equal(b.x.turn, 1);
  assert.equal(b.parts![FINISH].act, "done");
});

test("the single hero can leave a wedge on the brace and turn the other side", () => {
  const w = start(), b = w.state.boss!;
  useWedge(w);
  on(w, TWIST);
  run(w, 0.14);
  assert.equal(b.x.grip, w.state.active);
  on(w, FINISH);
  const turn = run(w, 0.14);
  assert.ok(turn.all.some(eventOf("turn")));
  assert.equal(b.parts![BRACE].act, "wedge");
});

test("a partner can take a braced side automatically when the player walks away", () => {
  const w = start(), b = w.state.boss!, first = active(w), mate = partnerOf(w)!;
  on(w, BRACE);
  run(w, 0.1);
  assert.equal(b.x.brace, first.id);
  on(w, TWIST);
  run(w, 4, {}, () => b.x.brace === mate.id);
  assert.equal(b.x.brace, mate.id);
  assert.equal(w.state.active, first.id);
  on(w, FINISH);
  run(w, 0.15);
  assert.equal(b.x.turn, 1);
});

test("taking the wrong arc releases the twist but keeps the brace", () => {
  const w = start(), b = w.state.boss!;
  useWedge(w);
  on(w, TWIST);
  run(w, 0.14);
  const p = b.parts![TWIST].pos;
  put(active(w), p[0], p[2] - b.x.dir * 2.2);
  const wrong = run(w, 0.24);
  assert.ok(wrong.all.some(eventOf("wrong")));
  assert.equal(b.x.grip, -1);
  assert.equal(b.x.turn, 0);
  assert.equal(b.x.brace, WEDGE);
});

test("the second stage flips the direction and waits for a yawn", () => {
  const w = start(2), b = w.state.boss!;
  useWedge(w);
  assert.equal(b.x.reveal, 0);
  assert.equal(b.parts![FINISH].act, "hidden");
  on(w, TWIST);
  const log = run(w, 2, {}, () => b.x.reveal === 1);
  assert.ok(log.all.some(eventOf("yawn")));
  assert.ok(log.all.some(eventOf("arrow")));
  assert.ok(b.parts![FINISH].pos[2] < b.parts![TWIST].pos[2]);
  on(w, FINISH);
  const turn = run(w, 0.14);
  assert.ok(turn.all.some(eventOf("turn")));
});

test("the final milk lane gives a warning and leaves time to split and catch", () => {
  const w = start(3), b = w.state.boss!;
  useWedge(w);
  on(w, TWIST);
  run(w, 0.2, {}, () => b.act === "warn");
  assert.equal(b.parts![MILK].act, "warn");
  const [sign] = w.state.warnings;
  assert.equal(sign.shape.kind, "line");
  assert.ok(sign.dur >= 1.2);
  const [x, , z] = b.parts![TWIST].pos;
  put(active(w), x + 2.2, z);
  run(w, 3.4, {}, () => b.x.reveal === 1);
  assert.equal(b.parts![MILK].act, "hidden");
  assert.equal(w.state.warnings.length, 0);
  on(w, FINISH);
  run(w, 3, {}, () => b.act === "dizzy");
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.15, t => ({ grab: t < 0.12 }));
  assert.equal(b.act, "carried");
});

test("a partner demonstrates the brace and turn when the player needs a lesson", () => {
  const w = start(), b = w.state.boss!;
  b.x.vain = b.x.due;
  b.t = b.dur;
  const log = run(w, 7.5, t => ({ move: [t < 0.3 ? 1 : 0, 0] }), () => b.x.armed === 1);
  assert.ok(log.all.some(eventOf("teach")));
  assert.ok(log.all.some(eventOf("brace")));
  assert.equal(b.x.anchor, w.state.partner);
  assert.equal(b.x.brace, WEDGE);
  const shown = run(w, 5.5, {}, () => b.act === "creak");
  assert.ok(shown.all.some(eventOf("grip")));
  assert.ok(shown.all.some(eventOf("turn")));
});

test("the wave wedge teaches the turn and stuns nearby crooks", () => {
  const w = stage(0, 9, { world: "cookiecanyon" });
  on(w, BRACE);
  run(w, 0.1);
  assert.equal(w.state.idea!.x.brace, WEDGE);
  const twist = w.state.idea!.parts![TWIST].pos;
  const c = crook(w, "shield", twist[0] + 2.2, twist[2]);
  setAct(c, "rest", 99);
  on(w, TWIST);
  run(w, 0.1);
  on(w, FINISH);
  const log = run(w, 0.1);
  assert.ok(log.all.some(eventOf("caught")));
  assert.equal(c.act, "dizzy");
});

test("the playable Twins clap crooks into a tight group through a shield", () => {
  const w = stage(0, 16, { team: ["crumble", "lamine"] });
  const a = crook(w, "shield", 0, 12), b = crook(w, "shield", 1.35, 11.9), c = crook(w, "shield", -1.35, 11.9);
  const unhurt = crook(w, "shield", 4.8, 11.9);
  for (const u of [a, b, c, unhurt]) setAct(u, "rest", 99);
  setAct(a, "hunt");
  a.heading = Math.PI;
  const log = run(w, 0.85, t => ({ action: t < 0.1 }), () => w.state.powers?.some(s => s.units?.length === 3) ?? false);
  const shot = w.state.powers?.find(s => s.act === "clap");
  assert.ok(shot);
  assert.deepEqual(new Set(shot.units), new Set([a.id, b.id, c.id]));
  assert.ok(log.all.some(({ e }) => e.type === "power" && e.what === "hit" && e.hits === 3));
  const gap = flatDist(b.pos, c.pos);
  run(w, 0.2);
  assert.ok(flatDist(b.pos, c.pos) < gap);
  assert.equal(unhurt.act, "rest");
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
