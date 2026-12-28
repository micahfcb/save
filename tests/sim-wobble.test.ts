import assert from "node:assert/strict";
import { test } from "node:test";
import { STEP } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { partnerOf, setAct, type World } from "../src/sim/world.ts";
import { wobble as signs } from "../src/ui/bosses/wobble.ts";
import { WOBBLE_CROWN, WOBBLE_ECHO } from "../src/worlds/jellycastle.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3) => createWorld(setup({ world: "jellycastle", pals: 5, from: { wave: 3, bossStage } }));
const boss = (w: World) => w.state.boss!;
const heard = (l: Log, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(i: 1 | 2 | 3): World {
  const w = make(i);
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function onPad(w: World): void {
  const [x, , z] = boss(w).parts![0].pos;
  put(active(w), x, z);
  run(w, 0.05);
  assert.equal(boss(w).x.who, w.state.active);
  assert.equal(active(w).act, "bounce");
}
function good(w: World): Log {
  const b = boss(w);
  run(w, 2.5, {}, () => b.x.glow === 1);
  assert.equal(b.x.glow, 1);
  assert.equal(w.state.target, -2);
  assert.deepEqual(w.boss?.posOf(w, -2), b.parts![0].pos);
  step(w, input({ action: true }));
  const l = run(w, 2, {}, () => b.x.air < 0.02);
  assert.ok(heard(l, "bounce"));
  return l;
}

test("the short intro safely shows a partner catching the rhythm", () => {
  const w = make(1);
  run(w, 4, {}, () => w.state.phase === "bossIntro");
  const l = run(w, 6.05, {}, () => {
    assert.equal(w.state.warnings.length, 0);
    return w.state.phase === "boss";
  });
  assert.equal(w.state.phase, "boss");
  for (const what of ["hop", "cue", "bounce"]) assert.ok(heard(l, what), what);
  assert.equal(boss(w).stage, 1);
  assert.equal(boss(w).x.chain, 0);
});

test("three good landings launch above the crown and clear the round directly", () => {
  const w = start(1), b = boss(w);
  onPad(w);
  let lastPeak = active(w).pos[1];
  for (const expected of [1, 2, 3]) {
    run(w, 1.3, {}, () => b.x.glow === 1);
    const nextPeak = active(w).pos[1];
    assert.ok(nextPeak > lastPeak);
    lastPeak = nextPeak;
    assert.equal(b.x.glow, 1);
    step(w, input({ action: true }));
    const l = run(w, 1.5, {}, () => b.x.chain === expected);
    assert.ok(heard(l, "bounce"));
    assert.equal(b.parts![3 + expected - 1].act, "lit");
  }
  assert.equal(b.x.launch, 1);
  assert.equal(b.parts![2].act, "open");
  let peak = 0;
  const shot = run(w, 2, (_t, w) => {
    peak = Math.max(peak, active(w).pos[1]);
    return {};
  }, () => b.act === "crown-hit");
  assert.ok(peak > WOBBLE_CROWN.y + 0.7);
  assert.ok(heard(shot, "crown"));
  assert.equal(b.act, "crown-hit");
  assert.ok(!shot.ballHit && !shot.kick);
  run(w, 1.05);
  assert.equal(b.stage, 2);
});

test("the visible input cue stays open for at least a second in every round", () => {
  for (const stage of [1, 2, 3] as const) {
    const w = start(stage), b = boss(w);
    onPad(w);
    assert.equal(signs.actionIcon?.(b), "wobble-power");
    assert.equal(signs.deaf?.(b), true);
    run(w, 2, {}, () => b.x.glow > 0);
    assert.equal(signs.deaf?.(b), false);
    let steps = 0;
    while (b.x.glow && steps < 120) {
      step(w, input());
      steps++;
    }
    assert.ok(steps * STEP >= 1 - 1e-9, "round " + stage);
    assert.ok(steps < 120);
  }
});

test("an early press and a held button do not repeat, and one miss lowers one bounce", () => {
  const w = start(1), b = boss(w);
  onPad(w);
  good(w);
  good(w);
  assert.equal(b.x.chain, 2);
  const l = run(w, 2.3, { action: true }, () => b.x.chain < 2);
  assert.ok(heard(l, "low"));
  assert.equal(b.x.chain, 1);
  run(w, 2, { action: true });
  assert.equal(b.x.chain, 0);
  run(w, 0.05);
  good(w);
  assert.equal(b.x.chain, 1);
});

test("the moving pad carries a steady jumper, who can also deliberately leave it", () => {
  const w = start(2), b = boss(w);
  onPad(w);
  const x = active(w).pos[0];
  run(w, 0.65);
  assert.ok(active(w).pos[0] > x + 0.3);
  assert.ok(Math.abs(active(w).pos[0] - b.parts![0].pos[0]) < 0.2);
  const exit = run(w, 1.65, { move: [0, -1] }, () => !b.x.who);
  assert.equal(b.x.who, 0);
  assert.ok(!heard(exit, "crown"));
});

test("the third round echoes with a partner and can also finish solo", () => {
  const w = start(3), b = boss(w), p = partnerOf(w)!;
  put(p, WOBBLE_ECHO[0], WOBBLE_ECHO[2]);
  onPad(w);
  const first = good(w);
  assert.ok(heard(first, "echo"));
  assert.equal(b.x.echoer, p.id);
  assert.equal(p.act, "bounce");
  w.state.partner = null;
  good(w);
  good(w);
  run(w, 3, {}, () => b.act === "dizzy");
  assert.equal(b.act, "dizzy");
  assert.ok(!w.boss?.action?.active(w));
  put(active(w), b.pos[0], b.pos[2] + 1);
  run(w, 0.06);
  assert.equal(w.state.grabTarget, -1);
});

test("the trampoline launches a shield from below and returns it dizzy", () => {
  const w = stage(0, 12, { team: ["wobble", "lamine", "sprinkle", "ghost", "robot"] });
  const c = crook(w, "shield", 0, 9.2);
  setAct(c, "hunt");
  c.heading = Math.PI;
  run(w, 0.04);
  assert.equal(w.state.target, c.id);
  step(w, input({ action: true }));
  run(w, 0.7, {}, () => w.state.powers?.[0]?.act === "spring");
  assert.equal(c.act, "bounce");
  run(w, 0.28);
  assert.ok(c.pos[1] > 1.3);
  run(w, 0.75);
  assert.equal(c.act, "dizzy");
  assert.equal(c.pos[1], 0);
  assert.equal(w.state.powers?.length, 0);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
