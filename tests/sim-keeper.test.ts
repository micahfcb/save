import assert from "node:assert/strict";
import { test } from "node:test";
import { play } from "../src/sim/caught.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { cupLine, throughGate } from "../src/sim/cup-pass.ts";
import { isFit, partnerOf, setAct, units, type World } from "../src/sim/world.ts";
import { keeper as signs } from "../src/ui/bosses/keeper.ts";
import { CUP_GATES, CUP_GOAL_HALF, CUP_GOAL_Z } from "../src/worlds/cupnight.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3) => createWorld(setup({ world: "cupnight", pals: 5, from: { wave: 3, bossStage } }));
const boss = (w: World) => w.state.boss!;
const heard = (l: Log, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(i: 1 | 2 | 3): World {
  const w = make(i);
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function lineUp(w: World): void {
  const b = boss(w), a = active(w), p = partnerOf(w)!;
  const gates = CUP_GATES[b.stage - 1], z = gates[Math.min(b.x.gates, gates.length - 1)];
  const [, , aim] = cupLine([a.pos[0], 0, a.pos[2] - 0.72], [p.pos[0], 0, p.pos[2] - 0.72], z);
  put(a, a.pos[0], aim + 0.72);
  if (b.stage === 3 && b.x.gates >= 1) run(w, 0.3);
}
function send(w: World): Log {
  const a = active(w).id, p = w.state.partner;
  const first = run(w, 0.1, (t) => ({ swap: t < 0.03 }));
  assert.ok(heard(first, "pass"));
  assert.equal(w.state.active, a);
  assert.equal(w.state.ball.state, "flying");
  const rest = run(w, 1.1, {}, () => boss(w).x.ball === 0);
  assert.equal(w.state.active, p);
  assert.ok(heard(rest, "receive"));
  return rest;
}

test("the trace lights a real line only when its crossing reaches the gate", () => {
  const from: [number, number, number] = [-6, 0, 2], to: [number, number, number] = [6, 0, 4];
  assert.equal(throughGate(from, to, 6), false);
  const here = cupLine(from, to, 6);
  assert.equal(throughGate(here, to, 6), true);
  assert.equal(throughGate([1, 0, 4], to, 6), false);
});

test("the quick show demonstrates the gate, dive and rolling goal without damage", () => {
  const w = make(1);
  run(w, 4, {}, () => w.state.phase === "bossIntro");
  const l = run(w, 6.05, {}, () => {
    assert.equal(w.state.warnings.length, 0);
    return w.state.phase === "boss";
  });
  assert.equal(w.state.phase, "boss");
  for (const e of ["pass", "gate", "dive", "open", "goal"]) assert.ok(heard(l, e), e);
  assert.equal(boss(w).stage, 1);
  assert.equal(boss(w).x.goals, 0);
});

test("a bare switch still rolls the ball across, but the uncharged shot is saved", () => {
  const w = start(1), b = boss(w);
  assert.equal(b.x.passOK, 0);
  const miss = send(w);
  assert.ok(heard(miss, "miss"));
  assert.equal(b.x.gates, 0);
  const l = run(w, 1.6, (t) => ({ action: t < 0.045 }));
  assert.ok(heard(l, "kick"));
  assert.ok(heard(l, "save"));
  assert.ok(heard(l, "rebound"));
  assert.equal(b.x.goals, 0);
  assert.equal(w.state.ball.state, "ready");
});

test("the keeper still saves an uncharged shot if a different hero gets control", () => {
  const w = start(3), b = boss(w), a = active(w), p = partnerOf(w)!;
  step(w, input({ action: true }));
  assert.equal(b.x.shooter, a.id);
  play(w, p);
  const l = run(w, 1.6);
  assert.ok(heard(l, "save"));
  assert.equal(b.x.goals, 2);
});

test("moving the pass through the gate gives the receiver an open shot", () => {
  const w = start(1), b = boss(w);
  run(w, 0.66, { move: [0, -0.7] });
  assert.equal(b.x.passOK, 1);
  assert.ok(heard(send(w), "gate"));
  const dive = run(w, 1.5, {}, () => b.act === "open");
  assert.ok(heard(dive, "dive"));
  assert.equal(b.act, "open");
  assert.equal(Math.sign(b.pos[0]), -1);
  assert.equal(w.state.target, -1);
  const shot = run(w, 1.2, (t) => ({ action: t < 0.045 }), () => b.act === "goal");
  assert.ok(heard(shot, "goal"));
  assert.equal(w.state.ball.pos[2], CUP_GOAL_Z);
  assert.equal(b.x.goals, 1);
  run(w, 1.4);
  assert.equal(b.stage, 2);
});

test("shooting at the first shoot cue scores, and a feint cannot replace a pass", () => {
  const w = start(2), b = boss(w);
  run(w, 2, {}, () => b.act === "fake");
  assert.equal(b.act, "fake");
  const blocked = run(w, 1.6, (t) => ({ action: t < 0.05 }));
  assert.ok(heard(blocked, "save"));
  assert.equal(b.x.goals, 1);
  lineUp(w);
  send(w);
  assert.equal(b.act, "gather");
  assert.equal(w.state.hint, "cup-shoot");
  assert.equal(signs.actionIcon?.(b), "ball");
  assert.equal(signs.hints["cup-shoot"].sign, undefined);
  assert.equal(signs.hints["cup-rebound"].sign, undefined);
  const shot = run(w, 1, (t) => ({ action: t < 0.05 }), () => b.act === "goal");
  assert.ok(heard(shot, "goal"));
});

test("the last round needs both gates and lets the ball through the smaller goal", () => {
  const w = start(3), b = boss(w);
  lineUp(w);
  assert.ok(heard(send(w), "gate"));
  assert.equal(b.x.gates, 1);
  assert.equal(b.x.armed, 0);
  const failed = run(w, 1.6, (t) => ({ action: t < 0.045 }));
  assert.ok(heard(failed, "save"));
  assert.equal(b.x.gates, 1);
  assert.equal(b.x.goals, 2);
  lineUp(w);
  assert.ok(heard(send(w), "gate"));
  assert.equal(b.x.gates, 2);
  run(w, 1.4, {}, () => b.act === "open");
  const scored = run(w, 1.2, (t) => ({ action: t < 0.08 }), () => b.act === "goal");
  assert.ok(heard(scored, "goal"));
  assert.ok(Math.abs(w.state.ball.pos[0]) < CUP_GOAL_HALF[2]);
  const done = run(w, 1.4);
  assert.equal(b.act, "dizzy");
  assert.ok(heard(done, "full"));
  assert.ok(!w.boss?.controls?.active(w));
  assert.equal(signs.actionIcon?.(b), undefined);
  assert.equal(b.x.armed, 0);
  assert.equal(w.state.ball.state, "ready");
  const p = partnerOf(w)!;
  assert.equal(w.boss?.across?.(w, p), null);
  const swap = run(w, 0.05, (t) => ({ swap: t < 0.02 }));
  assert.equal(w.state.active, p.id);
  assert.ok(swap.swap);
  assert.ok(!heard(swap, "pass"));
  const normal = run(w, 0.55, (t) => ({ action: t < 0.045 }));
  assert.ok(normal.juggle || normal.kick || normal.bombThrown);
  const a = active(w);
  put(a, b.pos[0], b.pos[2] + 1);
  run(w, 0.05);
  assert.equal(w.state.grabTarget, -1);
  run(w, 0.3, (t) => ({ grab: t < 0.05 }));
  assert.equal(a.carries, -1);
  run(w, 0.45);
  assert.ok(w.wait.chosen, "the partner has resumed finding an ordinary catch position");
  run(w, 0.85, (t) => ({ grab: t > 0.04 }));
  assert.equal(a.act, "spin");
  assert.ok(w.state.aim);
  const throwLog = run(w, 0.12);
  assert.ok(throwLog.toss);
  assert.equal(a.carries, undefined);
});

test("a final pass can be queued as the player settles on the line", () => {
  const w = start(3), b = boss(w);
  lineUp(w);
  send(w);
  run(w, 1.1);
  const a = active(w), p = partnerOf(w)!;
  const [, , aim] = cupLine([a.pos[0], 0, a.pos[2] - 0.72], [p.pos[0], 0, p.pos[2] - 0.72], CUP_GATES[2][1]);
  put(a, a.pos[0], aim + 0.72);
  run(w, 0.035);
  assert.equal(w.state.hint, "cup-set");
  step(w, input({ swap: true }));
  assert.equal(b.x.ball, 0);
  assert.equal(b.x.queued, 1);
  const l = run(w, 1.2);
  assert.ok(heard(l, "gate"));
  assert.ok(heard(l, "receive"));
  assert.equal(b.x.gates, 2);
});

test("when only one hero reaches the pitch, a teammate is restored and can receive", () => {
  const w = make(1), a = active(w);
  for (const u of units(w)) if (u.id !== a.id && u.mind.team) setAct(u, "turned");
  w.state.partner = null;
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.ok(partnerOf(w) && isFit(partnerOf(w)!));
  lineUp(w);
  send(w);
  assert.ok(isFit(active(w)) && partnerOf(w) && isFit(partnerOf(w)!));
});

test("a leftover lift from the waves is cleared before kickoff", () => {
  const w = make(1), a = active(w);
  run(w, 4, {}, () => w.state.phase === "bossIntro");
  const c = crook(w, "shield", a.pos[0], a.pos[2]);
  a.carries = c.id;
  c.carriedBy = a.id;
  setAct(a, "carry");
  setAct(c, "carried");
  run(w, 1.3);
  assert.equal(a.carries, undefined);
  assert.equal(c.carriedBy, undefined);
  assert.ok(a.act !== "carry" && a.act !== "spin");
});

test("a masked teammate cannot interrupt the two attackers on the pitch", () => {
  const w = start(1), a = active(w), p = partnerOf(w)!;
  const spare = units(w).find((u) => u.mind.team && u !== a && u !== p)!;
  setAct(spare, "turned");
  put(spare, a.pos[0], a.pos[2] + 0.6);
  spare.mind.mark = a.id;
  spare.mind.b = 2;
  run(w, 4);
  assert.equal(active(w).id, a.id);
  assert.equal(partnerOf(w)?.id, p.id);
  assert.ok(isFit(a) && isFit(p));
});

test("a punt is warned, rebounds into play, and keeps both attackers available", () => {
  const w = start(2), b = boss(w);
  run(w, 13, {}, () => b.act === "warn");
  assert.equal(w.state.warnings.length, 1);
  assert.ok(w.state.warnings[0].dur >= 1.45);
  const l = run(w, 3);
  assert.ok(heard(l, "punt"));
  assert.ok(heard(l, "rebound"));
  assert.ok(isFit(active(w)) && partnerOf(w) && isFit(partnerOf(w)!));
});

test("the glove holds three crooks briefly and puts them down dizzy", () => {
  const w = stage(0, 12, { team: ["keeper", "lamine", "sprinkle", "ghost", "robot"] });
  const row = [-2.2, 0, 2.2].map((x) => crook(w, "shield", x, x ? 9.35 : 10));
  for (const c of row) setAct(c, "rest", 30);
  run(w, 0.05);
  step(w, input({ action: true, move: [0, 0.3] }));
  run(w, 0.4, {}, () => w.state.powers?.[0]?.act === "catch");
  assert.equal(w.state.powers?.[0]?.act, "catch");
  assert.equal(w.state.powers?.[0]?.units?.length, 3);
  run(w, 0.7);
  assert.ok(row.every((c) => c.act === "dizzy" && c.carriedBy === undefined));
  assert.equal(w.state.powers?.length, 0);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});

test("even a full crowd watches from the sidelines during a pass", () => {
  const w = createWorld(setup({ world: "cupnight", pals: 42, from: { wave: 3, bossStage: 1 } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  run(w, .35, t => ({swap: t < .04}));
  const b = boss(w), seats = new Set<string>();
  for (const u of units(w)) {
    if (u.side !== "hero" || u.id === b.x.left || u.id === b.x.right) continue;
    assert.ok(Math.abs(u.pos[0]) > 11);
    seats.add(u.pos[0]+","+u.pos[2]);
  }
  assert.equal(seats.size,42);
});
