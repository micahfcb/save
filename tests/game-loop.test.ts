import { test } from "node:test";
import assert from "node:assert/strict";
import { STEP, type Game, type GameEvent, type GameState } from "../src/contract.ts";
import { MOST_STEPS, createLoop, type Clock } from "../src/game/loop.ts";
import { LADDER, createPace, firstStep } from "../src/game/quality.ts";

function rig() {
  let steps = 0, t = 0, next: ((t: number) => void) | null = null;
  const state = { events: [] as GameEvent[] } as GameState, drawn: { events: number; alpha: number }[] = [], heard: string[] = [], paces: number[] = [];
  const game: Game = { state, step() { steps++; state.events = steps % 2 ? [{ type: "ballBack" }] : []; } };
  const clock: Clock = { now: () => t, request: (f) => { next = f; return 1; }, cancel: () => { next = null; } };
  const loop = createLoop({ game, read: () => ({ move: [0, 0], action: false, swap: false, camera: 0 }), draw: (_dt, _s, events, alpha) => { drawn.push({ events: events.length, alpha }); }, onEvent: (e) => heard.push(e.type), onPace: (ms) => paces.push(ms) }, clock);
  return { loop, drawn, heard, paces, get steps() { return steps; }, get waits() { return next !== null; }, wait(ms: number) { t += ms; const f = next; next = null; f?.(t); } };
}

test("sixty steps a second at any frame rate", () => {
  for (const hz of [30, 60, 90, 120]) {
    const r = rig(); r.loop.run(true);
    for (let i = 0; i < hz * 2; i++) r.wait(1000 / hz);
    assert.ok(Math.abs(r.steps - 120) <= 1, `${hz} Hz: ${r.steps}`);
    assert.ok(r.drawn.every((d) => d.alpha >= 0 && d.alpha < 1.001));
  }
});
test("no event is lost or told twice when frames and steps do not match", () => {
  const r = rig(); r.loop.run(true);
  for (let i = 0; i < 200; i++) r.wait([4, 40, 11, 70][i % 4]);
  assert.equal(r.drawn.reduce((n, d) => n + d.events, 0), r.heard.length);
  assert.equal(r.heard.length, Math.ceil(r.steps / 2));
});
test("a long sleep is no jump", () => {
  const r = rig(); r.loop.run(true); r.wait(16); const before = r.steps;
  r.wait(60000); assert.ok(r.steps - before <= MOST_STEPS);
});
test("a pause stops the rules, and afterwards the clock wakes up slowly", () => {
  const r = rig(); r.loop.run(true); for (let i = 0; i < 60; i++) r.wait(1000 / 60);
  r.loop.run(false); const at = r.steps; assert.equal(r.waits, false);
  r.loop.frame(0); assert.equal(r.steps, at, "a picture during a pause moves nothing");
  r.loop.run(true); for (let i = 0; i < 12; i++) r.wait(1000 / 60);
  assert.ok(r.steps - at < 6);
  for (let i = 0; i < 60; i++) r.wait(1000 / 60);
  const full = r.steps; for (let i = 0; i < 60; i++) r.wait(1000 / 60);
  assert.ok(Math.abs(r.steps - full - 60) <= 1);
});
test("a finished loop never runs again", () => {
  const r = rig(); r.loop.run(true); r.wait(16); r.loop.dispose(); r.loop.run(true); const n = r.steps; r.wait(500); assert.equal(r.steps, n);
});
test("the pace is measured, and a sleeping tab does not count", () => {
  const r = rig(); r.loop.run(true); for (let i = 0; i < 130; i++) r.wait(i % 10 ? 25 : 900);
  assert.ok(r.paces.length === 0); for (let i = 0; i < 20; i++) r.wait(25); assert.ok(Math.abs(r.paces[0] - 25) < 0.01);
});

test("weak devices begin light, and one bad moment changes nothing", () => {
  assert.equal(LADDER[firstStep({ memory: 2, cores: 8, touch: true })].tier, "low");
  assert.equal(LADDER[firstStep({ cores: 6, touch: true })].tier, "mid");
  assert.equal(LADDER[firstStep({ memory: 8, cores: 10, touch: false })].tier, "high");
  const p = createPace();
  assert.equal(p.down(60), false); assert.equal(p.down(16), false); assert.equal(p.calm(), false);
  p.down(25); p.down(25); assert.equal(p.calm(), true); assert.equal(p.calm(), false, "one step at a time");
  p.down(50); assert.equal(p.down(50), true, "very slow: it does not wait for a calm moment");
  assert.ok(STEP > 0);
});
