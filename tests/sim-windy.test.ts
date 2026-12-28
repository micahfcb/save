import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { WINDY_BRIDGE, WINDY_DOOR, WINDY_ROOF, WINDY_SAILS, WINDY_STANCE, WINDY_TEE } from "../src/sim/bosses/windy.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { headingOf, wrap } from "../src/sim/math.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { windy as sweep } from "../src/sim/powers/windy.ts";
import { active, flatDist, partnerOf, setAct, type World } from "../src/sim/world.ts";
import { windy as signs } from "../src/ui/bosses/windy.ts";
import { crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const LEVEL = { world: "minigolf", pals: 5 } as const;
const boss = (w: World) => w.state.boss!;
const ball = (w: World) => boss(w).parts![0];
const events = (l: Log) => l.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);

function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ ...LEVEL, losses, from: { wave: 3, bossStage } }));
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3): Partial<Input> {
  const a = active(w), dx = p[0] - a.pos[0], dz = p[2] - a.pos[2], d = Math.hypot(dx, dz);
  if (d < 0.22) return {};
  const pace = Math.min(1, d / 0.86);
  return { move: [dx * pace / d, -dz * pace / d] };
}

function aim(w: World): void {
  const mark = boss(w).parts![1].pos;
  run(w, 6, () => toward(w, mark), () => flatDist(active(w).pos, mark) < 0.24);
  assert.ok(flatDist(active(w).pos, mark) < 0.26);
}

function waitForWind(w: World, gap: boolean): void {
  const b = boss(w), flower = b.parts![5];
  run(w, 8, {}, () => (flower.act === "gap") === gap);
  assert.equal(flower.act === "gap", gap);
  assert.equal(ball(w).act, "ready");
}

test("the partner shows the real timed putt and leaves the live ball unscored", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const seen: string[] = [];
  for (let i = 0; i < 600 && w.state.phase !== "boss"; i++) {
    step(w, input());
    if (w.state.phase !== "bossIntro" || !w.state.boss?.x.demo) continue;
    assert.equal(boss(w).x.actor, partnerOf(w)?.id);
    assert.equal(boss(w).x.putts, 0);
    assert.equal(w.state.warnings.length, 0);
    seen.push(...w.state.events.flatMap((e) => e.type === "boss" ? [e.what] : []));
  }
  assert.equal(w.state.phase, "boss");
  assert.deepEqual(seen.filter((e) => ["putt", "sail", "door", "goal"].includes(e)), ["putt", "sail", "door", "goal"]);
  assert.equal(boss(w).x.demo, 0);
  assert.equal(boss(w).x.putts, 0);
  assert.deepEqual(ball(w).pos, WINDY_TEE);
});

test("there is no remote putt, and waiting at the tee never kicks for the hero", () => {
  const w = start(1), b = boss(w);
  assert.ok(!events(run(w, 2, (t) => ({ action: t % 0.25 < 0.10 }))).includes("putt"));
  aim(w);
  const waiting = run(w, 12);
  assert.ok(!events(waiting).includes("putt"));
  assert.equal(b.x.putts, 0);
  assert.deepEqual(ball(w).pos, WINDY_TEE);
  assert.equal(w.state.button, "kick");
});

test("a kick during a closed sail hits at the sail and rolls back through the gutter", () => {
  const w = start(1), b = boss(w);
  aim(w);
  const angle = () => {
    const a = b.parts![5].heading + Math.PI / 2, q = Math.PI / 2;
    return Math.abs(a - Math.round(a / q) * q);
  };
  run(w, 7, {}, () => angle() < 0.09);
  assert.ok(angle() < 0.09);
  const log = run(w, 2.1, { action: true });
  const puts = log.all.filter(({ e }) => e.type === "boss");
  const hit = puts.find(({ e }) => e.type === "boss" && e.what === "miss")?.e;
  assert.ok(hit?.type === "boss");
  assert.equal(hit.pos[2], WINDY_SAILS[0][2]);
  assert.ok(events(log).includes("return"));
  assert.ok(!events(log).includes("goal"));
  assert.equal(events(log).filter((e) => e === "putt").length, 1);
  assert.equal(b.x.putts, 0);
  assert.deepEqual(ball(w).pos, WINDY_TEE);
});

test("a slight wrong aim still meets the lane boundary and does not earn a goal", () => {
  const w = start(1);
  put(active(w), 1.32, 10.95);
  waitForWind(w, true);
  assert.equal(w.state.button, "kick");
  const trace = events(run(w, 2.4, (t) => ({ action: t < 0.08 })));
  assert.ok(trace.includes("putt") && trace.includes("miss") && trace.includes("return"));
  assert.ok(!trace.includes("goal"));
  assert.deepEqual(ball(w).pos, WINDY_TEE);
});

test("a putt at the flower cue passes the actual sail before the front door", () => {
  const w = start(1);
  aim(w);
  waitForWind(w, true);
  const l = run(w, 2, (t) => ({ action: t < 0.08 }), () => boss(w).x.putts === 1);
  assert.deepEqual(events(l).filter((e) => ["putt", "sail", "door", "goal", "miss"].includes(e)), ["putt", "sail", "door", "goal"]);
  assert.equal(boss(w).x.passed, 1);
  assert.equal(boss(w).x.putts, 1);
});

test("the second putt crosses the physically lifted bridge and preserves the first score", () => {
  const w = start(2), b = boss(w);
  aim(w);
  waitForWind(w, true);
  let lift = 0;
  const l = run(w, 2, (t) => {
    if (w.state.events.some((e) => e.type === "boss" && e.what === "bridge")) lift = b.x.bridge;
    return { action: t < 0.08 };
  }, () => b.x.putts === 2);
  const bridge = l.all.find(({ e }) => e.type === "boss" && e.what === "bridge")?.e;
  assert.ok(bridge?.type === "boss");
  assert.deepEqual(bridge.pos, WINDY_BRIDGE);
  assert.ok(lift >= 0.61);
  assert.equal(b.x.passed, 5);
  assert.equal(b.x.putts, 2);
});

test("the second tee moves visibly and a player cannot keep kicking from the old stance", () => {
  const w = start(2), b = boss(w);
  assert.ok(b.parts![8].pos[2] > WINDY_TEE[2] + 2.5);
  assert.deepEqual(ball(w).pos, b.parts![8].pos);
  put(active(w), WINDY_STANCE[0], WINDY_STANCE[2]);
  const missed = events(run(w, 6, (t) => ({ action: t % 0.3 < 0.1 })));
  assert.ok(!missed.includes("putt"));
  assert.equal(b.x.putts, 1);
  aim(w);
  waitForWind(w, true);
  assert.ok(events(run(w, 2, (t) => ({ action: t < 0.08 }))).includes("goal"));
});

test("missing after a checkpoint keeps preceding scores and leaves another real attempt", () => {
  const w = start(2, 3), b = boss(w);
  aim(w);
  const angle = () => {
    const a = b.parts![5].heading + Math.PI / 2, q = Math.PI / 2;
    return Math.abs(a - Math.round(a / q) * q);
  };
  run(w, 8, {}, () => angle() < 0.08);
  const wrong = events(run(w, 2.1, (t) => ({ action: t < 0.08 })));
  assert.ok(wrong.includes("miss") && wrong.includes("return"));
  assert.equal(b.stage, 2);
  assert.equal(b.x.putts, 1);
  waitForWind(w, true);
  const right = events(run(w, 2, (t) => ({ action: t < 0.08 }), () => b.x.putts === 2));
  assert.ok(right.includes("bridge") && right.includes("goal"));
});

test("the last ball passes two distinct sails, rises to the roof, drops and rolls through the door", () => {
  const w = start(3), b = boss(w);
  aim(w);
  waitForWind(w, true);
  const overGable: number[] = [];
  const doorStates: [number, number][] = [];
  const l = run(w, 4, (t) => {
    const [,height,z] = ball(w).pos;
    if (b.act === "roll" && z < -5.68 && z > -6.51) overGable.push(height);
    if (b.act === "door" && ball(w).pos[2] >= WINDY_DOOR[2]) doorStates.push([ball(w).pos[2], b.x.door]);
    return { action: t < 0.08 };
  }, () => b.x.putts === 3);
  assert.deepEqual(events(l).filter((e) => ["putt", "sail", "bridge", "roof", "door", "goal", "miss"].includes(e)), [
    "putt", "sail", "bridge", "sail", "roof", "door", "goal",
  ]);
  const positionOf = (name: string) => l.all.flatMap(({ e }) => e.type === "boss" && e.what === name ? [e.pos] : []);
  assert.deepEqual(positionOf("sail").map((pos) => pos[2]), WINDY_SAILS.map((pos) => pos[2]));
  assert.deepEqual(positionOf("roof"), [WINDY_ROOF]);
  assert.ok(overGable.length > 0 && Math.min(...overGable) > 3.67 + .24, "the ball clears the gable and its turning sails");
  assert.deepEqual(positionOf("door"), [WINDY_DOOR]);
  assert.ok(doorStates.length > 3 && doorStates[0][1] >= 0.55 && ball(w).pos[2] > WINDY_DOOR[2] + 1);
  assert.equal(b.x.passed, 7);
});

test("a real player can finish the fight and rescue Windy for future use", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const camera = createCamera(), player = PLAYERS.slow(7);
  run(w, 75, () => player(w.state, camera(w.state)), () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
  assert.equal(boss(w).act, "jailed");
  assert.equal(boss(w).x.putts, 3);
});

test("a pinwheel only brushes the crook when its rotating edge reaches him", () => {
  const w = stage(0, 9, LEVEL), p = w.state.idea!.parts![0];
  run(w, 1.8);
  p.heading = Math.PI;
  const c = crook(w, "sneak", p.pos[0], p.pos[2] - 1.25);
  setAct(c, "rest", 20);
  step(w, input());
  assert.notEqual(c.act, "dizzy");
  const log = run(w, 1.6, {}, () => c.act === "dizzy");
  assert.equal(c.act, "dizzy");
  assert.ok(events(log).includes("caught"));
  assert.equal(w.state.idea!.x.caught, 1);
  assert.equal(p.act, "used");
});

test("the hero's physical sweep reaches each crook only as the blade turns past him", () => {
  const w = stage(0, 6, { ...LEVEL, team: ["windy"] }), hero = active(w);
  const c = [[0, 2], [3.1, 6], [0, 10], [-3, 6], [0, -2]].map(([x, z]) => {
    const unit = crook(w, "sneak", x, z);
    setAct(unit, "rest", 20);
    return unit;
  });
  let prior = 0;
  const result = run(w, 1.4, (t) => {
    const shot = w.state.powers?.[0];
    if (shot?.act === "spin") {
      assert.deepEqual(shot.pos, [hero.pos[0], 0.6, hero.pos[2]]);
      for (const id of shot.units?.slice(prior) ?? []) {
        const target = w.byId.get(id)!;
        const ray = headingOf(target.pos[0] - shot.pos[0], target.pos[2] - shot.pos[2]);
        assert.ok(Math.abs(wrap(ray - shot.heading)) < 0.34);
      }
      prior = shot.units?.length ?? 0;
    }
    return { action: t < 0.09 };
  });
  assert.equal(prior, 4);
  assert.equal(c.filter((u) => u.act === "dizzy").length, 4);
  assert.notEqual(c[4].act, "dizzy");
  assert.deepEqual(w.state.powers, []);
  assert.ok(result.all.some(({ e }) => e.type === "power" && e.what === "end" && e.hits === 4));
  assert.equal(sweep.reach.range, 6.65);
});

test("the hero's wind cannot sweep through a solid drum", () => {
  const w = stage(-12.6, -9, { ...LEVEL, team: ["windy"] }), hero = active(w);
  const behind = crook(w, "sneak", -12.6, -2.6);
  const clear = crook(w, "sneak", -10.1, -8.5);
  setAct(behind, "rest", 20);
  setAct(clear, "rest", 20);
  assert.ok(flatDist(hero.pos, behind.pos) < sweep.reach.range);
  run(w, 1.4, (t) => ({ action: t < 0.09 }));
  assert.equal(clear.act, "dizzy");
  assert.notEqual(behind.act, "dizzy");
});

test("Windy's written hints fit in four words each", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(/\s+/).length <= 4, h.line);
});
