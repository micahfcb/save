import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input } from "../src/contract.ts";
import { BLOCK, RINGS } from "../src/sim/bosses/hoop.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { court } from "../src/sim/levels/court.ts";
import { wrap } from "../src/sim/math.ts";
import { run as play } from "../src/sim/players/run.ts";
import { usePower } from "../src/sim/powers/index.ts";
import type { World } from "../src/sim/world.ts";
import { BALLS } from "../src/worlds/court.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "court", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const b = (w: World) => w.state.boss!;
const part = (w: World, id: string) => b(w).parts!.find((p) => p.id === id)!;
const said = (log: Log, what: string) => log.all.filter(({ e }) => e.type === "boss" && e.what === what).length;
/** The hero stays at this place, whatever happens, and presses that. */
const stay = (w: World, p: readonly number[], seconds: number, press: Partial<Input> | ((t: number) => Partial<Input>) = {}, until?: () => boolean) =>
  run(w, seconds, (t) => { if (["idle", "move"].includes(active(w).act)) put(active(w), p[0], p[2]); return typeof press === "function" ? press(t) : press; }, until);
const GRAB = (t: number) => ({ grab: t > 0.4 && t < 0.5 });
/** Takes a ball, the golden one when there is one. */
const take = (w: World) => {
  const i = b(w).x.gold ? b(w).x.gold - 1 : BALLS.findIndex((_, n) => part(w, `ball-${n + 1}`).act === "lies");
  for (let n = 0; n < 5 && !b(w).x.held; n++) stay(w, part(w, `ball-${i + 1}`).pos, 1, GRAB);
  assert.equal(b(w).x.held, i + 1);
};
/** So far from him, `turn` beside the line on which he looks. */
const before = (w: World, turn = 0, far = 6) => [b(w).pos[0] + Math.sin(b(w).heading + turn) * far, 0, b(w).pos[2] - Math.cos(b(w).heading + turn) * far];
/** He throws, and the hero steps aside until he is bent. */
const bent = (w: World) => {
  for (let n = 0; n < 60 && b(w).act !== "bend"; n++) stay(w, before(w, 1.5, 9), 0.5, {}, () => b(w).act === "bend");
  assert.equal(b(w).act, "bend");
};
const dunk = (w: World, turn = 0) => { stay(w, before(w, turn), 1, GRAB, () => b(w).act === "dunk"); };

test("the waves: 16 to 30 bad guys, never more than eight at once, and balls to throw", () => {
  const { waves, idea } = court[0];
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30);
  assert.ok(waves.every((v) => v.length <= 8));
  assert.ok(idea);
});

test("in the waves one ball hops from head to head and comes back later", () => {
  const [x, , z] = BALLS[0];
  const w = stage(x + 0.5, z + 1, { world: "court" }), row = [3, 6, 8].map((n) => crook(w, "sneak", x + n, z));
  run(w, 1, GRAB);
  run(w, 1.5);
  assert.ok(row.filter((u) => u.act === "dizzy").length >= 2, row.map((u) => u.act).join());
  run(w, 8);
  assert.equal(w.state.idea!.parts[0].act, "lies");
});

test("the show teaches: the partner dunks, nobody is hurt, and at its end three balls lie there", () => {
  const w = createWorld(setup({ world: "court", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const what: string[] = [];
  let seconds = 0;
  while (w.state.phase !== "boss") {
    step(w, input({ action: seconds % 0.5 < 0.05, grab: seconds % 0.7 < 0.05 }));
    seconds += 1 / 60;
    if (w.state.phase === "bossIntro") for (const e of w.state.events) if (e.type === "boss") what.push(e.what);
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
  }
  assert.ok(["rise", "burst", "proud", "bend", "pass", "dunk", "burp"].every((e) => what.includes(e)), what.join());
  assert.equal(b(w).x.left, 4);
  assert.deepEqual([1, 2, 3].map((i) => part(w, `ball-${i}`).act), ["lies", "lies", "lies"]);
});

test("the whole trick: a ball, he bends, the throw, the dunk", () => {
  const w = start(1);
  take(w);
  // While he stands there is nothing to throw at.
  const vain = stay(w, before(w), 0.6, GRAB, () => b(w).act === "wind");
  assert.equal(said(vain, "pass"), 0);
  bent(w);
  assert.equal(w.state.hint, "dunk");
  dunk(w);
  assert.equal(b(w).act, "dunk");
  const log = run(w, 3, {}, () => b(w).act === "still");
  assert.equal(said(log, "dunk"), 1);
  assert.equal(b(w).x.left, 3);
});

test("he throws twice before the second dunk", () => {
  const w = start(2);
  take(w);
  let throws = 0;
  run(w, 25, () => { const p = before(w, 1.6, 9); put(active(w), p[0], p[2]); return {}; }, () => { throws += w.state.events.filter((e) => e.type === "boss" && e.what === "throw").length; return b(w).act === "bend"; });
  assert.equal(throws, 2);
});

test("his hand is in the way: from the front nothing happens, from the side the ball goes in, and gold counts double", () => {
  const w = start(3);
  assert.equal(b(w).x.left, 2);
  assert.ok(b(w).x.gold > 0);
  assert.equal(w.state.hint, "goldball");
  take(w);
  bent(w);
  assert.equal(b(w).x.block, 1);
  const inFront = [b(w).pos[0] + Math.sin(b(w).x.hand) * 5, 0, b(w).pos[2] - Math.cos(b(w).x.hand) * 5];
  assert.equal(said(stay(w, inFront, 0.8, GRAB), "pass"), 0);
  assert.equal(w.state.hint, "round");
  const [x, , z] = w.state.hintAt!, to = Math.atan2(x - b(w).pos[0], b(w).pos[2] - z);
  assert.ok(Math.abs(wrap(to - b(w).x.hand)) > BLOCK, "the arrow stands where the throw counts");
  stay(w, w.state.hintAt!, 1, GRAB, () => b(w).act === "dunk");
  assert.equal(b(w).act, "dunk");
  run(w, 4, {}, () => b(w).act === "dizzy");
  assert.equal(b(w).act, "dizzy");
});

test("whoever is hit drops the ball, and it lies there to be taken again", () => {
  const w = start(1);
  take(w);
  const log = run(w, 12, {}, () => !b(w).x.held);
  assert.equal(said(log, "lost"), 1);
  assert.ok([1, 2, 3].every((i) => part(w, `ball-${i}`).act === "lies"));
});

test("every ring lies on the ground for at least 1.2 seconds before his ball comes, and they do not touch", () => {
  const w = start(1), born = new Map<number, number>();
  let least = 9;
  run(w, 30, () => { put(active(w), 2, 9); return {}; }, () => {
    const now = new Set(w.state.warnings.map((o) => o.id));
    for (const o of w.state.warnings) if (!born.has(o.id)) born.set(o.id, w.state.time);
    for (const [id, t] of born) if (!now.has(id)) { least = Math.min(least, w.state.time - t); born.delete(id); }
    return false;
  });
  assert.ok(least >= 1.2 && least < 9, `${least}`);
  assert.ok(RINGS.apart >= RINGS.r * 2);
});

test("everybody finds the trick, and nobody wins without it", () => {
  for (const who of ["beginner", "slow", "average", "planner"]) for (const seed of [1, 2]) {
    assert.equal(play(setup({ world: "court", pals: 42, seed, from: { wave: 3, bossStage: 1 } }), who, 420).end, "won", `${who} ${seed}`);
  }
  for (const who of ["none", "masher", "tapper", "holder", "circler"]) {
    assert.notEqual(play(setup({ world: "court", pals: 42, seed: 3, from: { wave: 3, bossStage: 1 } }), who, 240).end, "won", who);
  }
});

test("his power: one ball bounces from head to head, up to three, and not to somebody far away", () => {
  const w = stage(0, 12, { world: "court", team: ["hoop", "sprinkle"] } as object);
  const me = active(w);
  assert.equal(me.kind, "hoop");
  const row = [7, 4, 1, -2].map((z) => crook(w, "sneak", 0, z)), far = crook(w, "sneak", 14, -9);
  me.heading = 0;
  run(w, 0.1);
  assert.ok(w.state.target);
  usePower(w, me);
  run(w, 2);
  assert.ok(row.filter((u) => u.act === "dizzy").length >= 3, row.map((u) => u.act).join());
  assert.notEqual(far.act, "dizzy");
});

test("whoever only follows the signs wins: he walks to the arrow, also while the hand taps, and presses after 0.35 s", () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const w = start(2, { seed: seed * 977, pals: 42 });
    let lit = 0;
    run(w, 240, () => {
      const s = w.state, me = active(w).pos, near = s.warnings.find((q) => q.shape.kind === "ring" && Math.hypot(me[0] - q.pos[0], me[2] - q.pos[2]) < q.shape.r + 0.5), at = s.hintAt ?? (s.hint === "grab" ? s.boss?.pos : null), goal = near?.pos ?? at;
      let move: [number, number] = [0, 0];
      if (goal) {
        const dx = goal[0] - me[0] || 0.1, dz = goal[2] - me[2], d = Math.hypot(dx, dz), way = near ? -1 : 1;
        if (near || d > 0.5) move = [(dx / d) * way, (-dz / d) * way];
      }
      lit = s.grabs !== "none" ? lit + 1 : 0;
      const n = lit - 21;
      return { move, grab: n > 0 && (s.grabs === "toss" ? n % 90 < 60 : n % 36 < 10) };
    }, () => ["won", "lost"].includes(w.state.phase));
    assert.equal(w.state.phase, "won", `seed ${seed}: ${w.state.phase}, stage ${w.state.boss?.stage}, ${w.state.time.toFixed(0)} s`);
  }
});
