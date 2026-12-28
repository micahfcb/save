import assert from "node:assert/strict";
import { test } from "node:test";
import type { LevelSetup } from "../src/contract.ts";
import { turnHero } from "../src/sim/caught.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { usePower } from "../src/sim/powers/index.ts";
import { createRnd } from "../src/sim/rng.ts";
import { active, partnerOf, setAct, type World } from "../src/sim/world.ts";
import { oldbubbles as signs } from "../src/ui/bosses/oldbubbles.ts";
import { crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3, more: Partial<LevelSetup> = {}) =>
  createWorld(setup({ world: "fishpond", pals: 5, from: { wave: 3, bossStage }, ...more }));
const fish = (w: World) => w.state.boss!;
const events = (log: Log) => log.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);

function start(n: 1 | 2 | 3): World {
  const w = make(n);
  run(w, 14, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  step(w, input());
  return w;
}

function hold(w: World): string {
  const b = fish(w);
  run(w, 3, { grab: true }, () => b.act === "taut" || b.act === "leap");
  assert.ok(b.act === "taut" || b.act === "leap", b.act);
  assert.equal(b.x.held, 1);
  assert.ok(b.x.tension >= 0.72 && b.x.tension < 1);
  assert.ok(w.state.warnings.length === 0);
  assert.equal(w.state.hint, "fish-loose");
  return b.act;
}

function release(w: World): void {
  step(w, input());
  const b = fish(w);
  assert.ok(b.act === "bank" || b.act === "net", b.act);
  assert.ok(w.state.events.some((e) => e.type === "boss" && e.what === "reel"));
}

function settled(w: World): void {
  run(w, 2, {}, () => fish(w).act === "swim");
  assert.equal(fish(w).act, "swim");
}

test("the harmless intro shows the partner holding to a leap and then releasing, without banking anything", () => {
  const w = make(1), seen = new Set<string>();
  let seconds = 0, taut = false;
  for (let frame = 0; frame < 900 && w.state.phase !== "boss"; frame++) {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    if (w.state.phase !== "bossIntro") continue;
    const b = fish(w);
    seconds += 1 / 60;
    assert.equal(b.stage, 1);
    assert.equal(b.x.bank, 0);
    if (b.act !== "enter") assert.equal(b.x.actor, partnerOf(w)?.id);
    if (b.x.tension >= 0.72 && b.x.held) taut = true;
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  assert.ok(taut);
  for (const e of ["cast", "leap", "reel"]) assert.ok(seen.has(e), [...seen].join(", "));
  assert.ok(seconds < 6.1);
  assert.equal(w.state.phase, "boss");
  assert.equal(fish(w).x.actor, active(w).id);
  assert.equal(fish(w).x.tension, 0);
});

test("brief taps, Attack, or a demonstration never earn line", () => {
  const w = start(1), b = fish(w);
  assert.equal(w.state.hint, "fish-reel");
  assert.equal(w.state.grabs, "grab");
  const short = run(w, 8, (t) => ({ grab: t % 1.35 < 0.07, action: t % 0.3 < 0.05 }));
  assert.ok(events(short).includes("loose"));
  assert.equal(b.stage, 1);
  assert.equal(b.x.bank, 0);
  assert.notEqual(b.act, "dizzy");
});

test("after several early releases the real partner shows the release, without taking the player's turn", () => {
  const w = start(1), b = fish(w);
  const partner = partnerOf(w)!;
  for (let n = 0; n < 3; n++) {
    run(w, 0.15, { grab: true });
    step(w, input());
  }
  const demo = run(w, 5, {}, () => b.x.teach === 1);
  assert.ok(events(demo).includes("teach"));
  assert.equal(b.x.actor, partner.id);
  assert.equal(b.stage, 1);
  const shown = run(w, 5, {}, () => b.x.teach === 0);
  assert.ok(events(shown).includes("reel"));
  assert.equal(b.x.actor, active(w).id);
  assert.equal(b.x.bank, 0);
  hold(w);
  release(w);
  assert.equal(b.stage, 2);
});

test("a fresh hold takes over a live lesson safely", () => {
  const w = start(1), b = fish(w);
  for (let n = 0; n < 3; n++) {
    run(w, 0.15, { grab: true });
    step(w, input());
  }
  run(w, 3, {}, () => b.x.teach === 1);
  assert.equal(b.x.teach, 1);
  step(w, input({ grab: true, move: [0.7, 0] }));
  assert.equal(b.x.teach, 0);
  assert.equal(b.x.actor, active(w).id);
  assert.equal(b.act, "swim");
  run(w, 0.4, { grab: true }, () => b.act === "reel");
  assert.equal(b.act, "reel");
  assert.equal(b.x.bank, 0);
});

test("the same hold starts reeling when the player settles on the shore", () => {
  const w = start(1), b = fish(w), a = active(w);
  const z = a.pos[2];
  const l = run(w, 2, { move: [1, 0], grab: true, action: true });
  assert.equal(a.pos[0], 5);
  assert.equal(a.pos[2], z);
  assert.equal(b.act, "swim");
  assert.ok(!events(l).includes("cast"));
  run(w, 0.65, { grab: true, action: true }, () => b.act === "reel");
  assert.equal(b.act, "reel");
  hold(w);
  release(w);
  assert.equal(b.stage, 2);
});

test("release on the first taut frame earns line, but holding too long slips only once", () => {
  const w = start(1), b = fish(w);
  assert.equal(hold(w), "taut");
  release(w);
  assert.equal(b.stage, 2);
  settled(w);
  assert.equal(hold(w), "leap");
  const slipped = run(w, 7, { grab: true });
  assert.equal(events(slipped).filter((e) => e === "slip").length, 1);
  assert.equal(b.stage, 2);
  assert.equal(b.x.bank, 0);
  assert.equal(b.x.reset, 1);
  assert.equal(w.state.hint, "fish-loose");
  step(w, input());
  assert.equal(b.x.reset, 0);
  assert.equal(hold(w), "leap");
  release(w);
  assert.equal(b.x.bank, 1);
});

test("banked line persists through a miss and all five releases end at the real partner's net", () => {
  const w = start(1), b = fish(w);
  hold(w);
  release(w);
  assert.equal(b.stage, 2);
  settled(w);
  hold(w);
  release(w);
  assert.equal(b.x.bank, 1);
  settled(w);
  assert.equal(hold(w), "taut");
  const missed = run(w, 6, { grab: true });
  assert.ok(events(missed).includes("slip"));
  assert.equal(b.x.bank, 1);
  step(w, input());
  hold(w);
  release(w);
  assert.equal(b.stage, 3);
  settled(w);
  assert.equal(hold(w), "leap");
  release(w);
  assert.equal(b.x.bank, 1);
  settled(w);
  assert.equal(hold(w), "taut");
  release(w);
  assert.equal(b.act, "net");
  const finish = run(w, 2, {}, () => b.act === "dizzy");
  assert.ok(events(finish).includes("full"));
  assert.equal(b.act, "dizzy");
  const mate = partnerOf(w)!;
  assert.ok(Math.hypot(b.pos[0] - mate.pos[0], b.pos[2] - mate.pos[2]) < 1.3);
  run(w, 25);
  assert.equal(b.act, "dizzy");
  assert.equal(w.state.phase, "boss");
  put(active(w), b.pos[0], b.pos[2] + 2.2);
  const z = active(w).pos[2];
  run(w, 0.18, { move: [0, 1] });
  assert.ok(active(w).pos[2] < z - 0.35);
  run(w, 0.9, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("unguided trials with varied holds find the first release without reading the hints", () => {
  let found = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const w = make(1, { seed });
    const random = createRnd(seed * 53 + 13);
    run(w, 14, {}, () => w.state.phase === "boss");
    run(w, 0.3);
    for (let attempt = 0; attempt < 8 && fish(w).stage === 1; attempt++) {
      run(w, random.range(0.08, 4.2), { grab: true });
      run(w, random.range(0.45, 1.7));
    }
    if (fish(w).stage > 1) found++;
  }
  assert.ok(found >= 11, `discovered the first pull in ${found} of 12 seeds`);
});

test("the normal brief checkpoint resumes the same stage with a slack line", () => {
  const w = make(3, { losses: 1 });
  const l = run(w, 6, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  assert.equal(fish(w).stage, 3);
  assert.equal(fish(w).x.tension, 0);
  assert.equal(fish(w).x.bank, 0);
  assert.ok(!events(l).includes("leap"));
});

test("reed loops snag one crossing crook, then float again", () => {
  const w = stage(0, 10, { world: "fishpond" });
  const spot = w.state.idea!.parts![0];
  assert.equal(spot.id, "reed-loop");
  const c = crook(w, "sneak", spot.pos[0], spot.pos[2]);
  run(w, 0.5);
  assert.equal(spot.act, "float");
  const log = run(w, 2, () => {
    put(c, spot.pos[0], spot.pos[2]);
    return {};
  }, () => spot.act === "used");
  assert.ok(events(log).includes("caught"));
  assert.equal(c.act, "dizzy");
  assert.equal(spot.act, "used");
  put(c, 15, 10);
  setAct(c, "dizzy", 20);
  run(w, spot.dur + 0.12);
  assert.equal(spot.act, "float");
});

test("the hero net cinches one crook, pulls him nearer, and opens where he becomes dizzy", () => {
  const w = stage(0, 8, { world: "fishpond", team: ["oldbubbles", "sprinkle"] });
  const c = crook(w, "shield", 0, 3), next = crook(w, "sneak", 0.8, 1.5);
  setAct(c, "rest", 12);
  setAct(next, "rest", 12);
  const l = run(w, 0.8, (t) => ({ action: t < 0.08 }), () => w.state.powers?.[0]?.act === "pull");
  const s = w.state.powers![0];
  assert.equal(s.act, "pull");
  assert.deepEqual(s.units, [c.id]);
  assert.equal(c.act, "carried");
  assert.ok(l.all.some(({ e }) => e.type === "power" && e.what === "hit" && e.hits === 1));
  const from = c.pos[2];
  run(w, 0.24);
  assert.ok(c.pos[2] > from + 1);
  assert.deepEqual(s.pos, c.pos);
  run(w, 0.6);
  assert.equal(c.act, "dizzy");
  assert.notEqual(next.act, "dizzy");
  assert.equal(c.pos[1], 0);
  assert.deepEqual(w.state.powers, []);
});

test("a caster who is hit lets the net's one catch go safely", () => {
  const w = stage(0, 8, { world: "fishpond", team: ["oldbubbles", "sprinkle"] });
  const c = crook(w, "sneak", 0, 2);
  setAct(c, "rest", 12);
  run(w, 0.7, (t) => ({ action: t < 0.08 }), () => w.state.powers?.[0]?.act === "pull");
  assert.equal(c.act, "carried");
  turnHero(w, active(w));
  step(w, input());
  assert.equal(c.act, "dizzy");
  assert.equal(c.pos[1], 0);
  assert.deepEqual(w.state.powers, []);
});

test("the net stops at solid ground instead of catching a crook on the far side", () => {
  const w = stage(12.8, -8.2, { world: "fishpond", team: ["oldbubbles", "sprinkle"] });
  const c = crook(w, "sneak", 12.8, -2.35);
  setAct(c, "rest", 12);
  w.state.target = c.id;
  usePower(w, active(w));
  const log = run(w, 0.8);
  assert.ok(!log.all.some(({ e }) => e.type === "power" && e.what === "hit"));
  assert.notEqual(c.act, "carried");
  assert.notEqual(c.act, "dizzy");
  assert.deepEqual(w.state.powers, []);
});

test("every hint has four words or fewer", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.trim().split(/\s+/).length <= 4);
});
