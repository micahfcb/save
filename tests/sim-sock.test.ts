import assert from "node:assert/strict";
import { test } from "node:test";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { kick } from "../src/sim/ball.ts";
import { headingOf, hyp } from "../src/sim/math.ts";
import { freeWay } from "../src/sim/peppers.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { HOLES } from "../src/worlds/felt.ts";
import { active, crook, has, input, put, run, setup, stage, units, type Log } from "./help/sim.ts";

const boss = (w: World) => w.state.boss!;
const did = (l: Log, what: string) => l.all.some((x) => x.e.type === "boss" && x.e.what === what);
const tap = (t: number) => ({ action: t < 0.1 });
const take = (t: number) => ({ grab: t < 0.1 });
const hurt = (w: World, l: Log) => l.all.some((x) => x.e.type === "squashed" && x.e.unit === w.state.active);
const plant = (w: World, id: string) => w.spec.props.findIndex((p) => p.id === id);
/** The fight has begun: he is hungry in the hole in the middle. The hero stands before pepper-3, which has a free way to him. */
function fight(stage = 1, more = {}): World {
  const w = createWorld(setup({ world: "felt", pals: 42, from: { wave: 3, bossStage: stage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  for (const u of units(w)) if (u.id !== w.state.active) put(u, 16, 14);
  beside(w);
  return w;
}
function beside(w: World, id = "pepper-3"): void {
  const p = w.spec.props[plant(w, id)].pos;
  put(active(w), p[0], p[2] + 2.5).heading = 0;
}
const until = (w: World, act: string, seconds = 20, hand = {}) => run(w, seconds, hand, () => boss(w).act === act);

test("every hole has two peppers with a free way, and the arrow never points at another one", () => {
  const w = fight();
  for (const [x, z] of HOLES) assert.ok(w.spec.props.filter((_, i) => freeWay(w, i, x, z)).length >= 2, `${x}, ${z}`);
  let seen = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const v = createWorld(setup({ world: "felt", seed, pals: 42, from: { wave: 3, bossStage: 1 } }));
    const hand = PLAYERS.beginner(seed);
    const camera = createCamera();
    while (v.state.time < 150 && v.state.phase !== "won" && v.state.phase !== "lost") {
      step(v, hand(v.state, camera(v.state)));
      if (v.state.hint !== "pepper") continue;
      seen++;
      const i = v.spec.props.findIndex((p) => p.pos === v.state.hintAt);
      assert.ok(freeWay(v, i, boss(v).pos[0], boss(v).pos[2]) && v.state.props[i].on === 1, `seed ${seed}`);
    }
  }
  assert.ok(seen > 500, `${seen}`);
});

test("a marked pepper flies into his mouth by itself, he gets sick, hangs over the rim, and can be carried", () => {
  const w = fight();
  run(w, 0.05);
  assert.equal(boss(w).act, "hungry");
  assert.equal(w.state.prop, "pepper-3");
  assert.equal(w.state.button, "kick");
  assert.equal(w.state.hint, "pepper");
  const l = run(w, 1, tap, () => w.state.peppers!.length > 0);
  assert.ok(has(l, "propOff"));
  assert.equal(w.state.peppers![0].id, "pepper-3");
  assert.equal(w.state.props[plant(w, "pepper-3")].on, 0);
  const more = until(w, "dizzy", 5);
  assert.ok(did(more, "taste") && did(more, "sick") && did(more, "full"));
  assert.equal(w.state.peppers!.length, 0);
  assert.equal(boss(w).size, 1, "he hangs there as large as he is");
  put(active(w), boss(w).pos[0], boss(w).pos[2] + 2);
  run(w, 0.4);
  run(w, 0.8, take);
  assert.equal(active(w).carries, -1);
  assert.ok(boss(w).size < 0.45);
});

test("the aim does not know the trick: the nearest one gets the ball, the sock or a pepper", () => {
  const w = fight();
  put(active(w), 4.2, -0.4).heading = 0;
  run(w, 0.5);
  assert.equal(w.state.prop, null);
  assert.equal(w.state.target, null, "no mark on a sock who would only eat it");
  assert.equal(w.shot.at, "boss");
  put(active(w), 3.4, 3.6);
  run(w, 0.5);
  assert.equal(w.state.prop, "pepper-1");
});

test("while he is under the ground a pepper has no mark, and a kick only makes it swing", () => {
  const w = fight();
  until(w, "under");
  beside(w);
  run(w, 0.02);
  assert.equal(boss(w).act, "under");
  assert.equal(w.state.prop, null);
  assert.ok(has(run(w, 0.3, tap), "juggle"), "the button keeps the ball");
  // Another ball that comes by.
  const p = w.spec.props[plant(w, "pepper-3")].pos;
  w.shot.heading = headingOf(p[0] - active(w).pos[0], p[2] - active(w).pos[2]);
  kick(w, active(w));
  const l = run(w, 0.6);
  assert.equal(l.pepperSwing, 1, "it swings once for one kick");
  assert.ok(!has(l, "propOff"));
  assert.equal(w.state.props[plant(w, "pepper-3")].on, 1, "it is not wasted");
});

test("in stage 1 the ball that he swallows comes back soft and harmless", () => {
  const w = fight();
  // He is nearer than any pepper, so the ball goes to him.
  put(active(w), 4.2, 0.2).heading = 0;
  run(w, 0.02);
  assert.equal(w.state.prop, null);
  const l = run(w, 1, tap, () => boss(w).act === "swallow");
  assert.ok(did(l, "swallow"));
  assert.equal(boss(w).x.ate, 1);
  const back = run(w, 6, {}, () => w.state.ball.state === "ready");
  assert.ok(did(back, "burp"));
  assert.ok(back.all.at(-1)!.t < 3.2, `${back.all.at(-1)!.t}`);
  assert.ok(!hurt(w, back) && !has(back, "warn"));
});

test("from stage 2 on he spits the ball back along a warned lane, and whoever steps aside is not hit", () => {
  for (const aside of [false, true]) {
    const w = fight(2);
    put(active(w), 4.2, 0.2).heading = 0;
    run(w, 1, tap, () => boss(w).act === "swallow");
    until(w, "load", 3);
    assert.ok(w.state.warnings.some((d) => covers(d, active(w).pos[0], active(w).pos[2])));
    const l = run(w, 6, (t) => ({ move: aside && t > 1.15 && t < 1.7 ? [-1, 0] : [0, 0] }), () => w.state.ball.state === "ready");
    assert.ok(did(l, "spit"));
    assert.equal(hurt(w, l), !aside);
    assert.equal(w.state.ball.state, "ready");
    assert.equal(boss(w).x.ball, 0);
  }
});

test("from stage 2 on a pepper counts only after his first attack", () => {
  const w = fight(2);
  until(w, "look");
  const i = w.spec.props.findIndex((_, k) => freeWay(w, k, boss(w).pos[0], boss(w).pos[2]));
  const id = w.spec.props[i].id;
  beside(w, id);
  run(w, 0.02);
  assert.equal(w.state.prop, null);
  run(w, 8, () => {
    beside(w, id);
    active(w).mind.safe = 1;
    return {};
  }, () => boss(w).act === "look" && boss(w).x.turn === 1 && boss(w).t > 0.1);
  assert.equal(w.state.prop, id);
});

test("he bites whoever is near and spits at whoever is far, and the lane stays until the bite is over", () => {
  for (const [x0, z0, act, then] of [[3, 0, "aim", "bite"], [2.2, 10, "load", "spit"]] as [number, number, string, string][]) {
    const w = fight();
    until(w, "look");
    const b = boss(w);
    b.pos[0] = HOLES[0][0];
    b.pos[2] = HOLES[0][1];
    put(active(w), x0, z0);
    until(w, act, 2);
    assert.equal(b.act, act);
    until(w, then, 3);
    const [x, y] = [b.x.tx, b.x.tz];
    if (then === "bite") {
      assert.ok(hyp(x - b.pos[0], y - b.pos[2]) <= 8.001);
      while (b.act === "bite" && b.t < b.dur - 0.02) {
        assert.equal(w.state.warnings.filter((d) => d.shape.kind === "line").length, 1);
        assert.deepEqual([b.x.tx, b.x.tz], [x, y]);
        step(w, input());
      }
    } else run(w, 3, {}, () => b.act !== "spit");
    if (b.act === "bite") run(w, 0.1);
    assert.ok(active(w).cracked, "he did not step aside");
    run(w, 0.1);
    assert.equal(w.state.warnings.length, 0);
  }
});

test("a trembling hole warns, then it throws whoever still stands on it", () => {
  for (const stays of [true, false]) {
    const w = fight();
    until(w, "shake");
    const b = boss(w);
    assert.equal(w.state.warnings.length, 1);
    put(active(w), b.pos[0] + 0.5, b.pos[2]);
    const l = run(w, 3, stays ? {} : { move: [1, 0] }, () => b.act === "up");
    assert.equal(hurt(w, l), stays);
  }
});

test("in a wave a pepper flies on and knocks down a lid too, and a new one is ripe after eight seconds", () => {
  const w = stage(3, 11, { world: "felt" });
  const c = crook(w, "shield", 3, 3);
  const d = crook(w, "sneak", 3.2, 0.5);
  run(w, 0.02);
  // Somebody stands behind the plant, so it is worth a kick.
  assert.equal(w.state.prop, "pepper-1");
  const l = run(w, 1.4, tap);
  assert.equal(c.act, "dizzy");
  assert.equal(d.act, "dizzy");
  assert.ok(l.all.some((x) => x.e.type === "ballHit" && x.e.row === 2));
  assert.equal(w.state.peppers!.length, 0);
  assert.equal(w.state.props[0].on, 0);
  const more = run(w, 9, {}, () => w.state.props[0].on === 1);
  assert.ok(has(more, "propOn") && more.all.at(-1)!.t > 6 && more.all.at(-1)!.t < 8.2);
});

test("sprinkles taste like candy: he stays up with his mouth open, once each time he comes up", () => {
  const w = fight();
  const b = boss(w);
  assert.ok(w.boss!.bomb(w, b.pos[0], b.pos[2] + 1, 2.4));
  assert.equal(b.act, "yum");
  run(w, 0.5);
  assert.equal(b.x.mouth, 1);
  assert.equal(w.state.prop, "pepper-3");
  assert.ok(!w.boss!.bomb(w, b.pos[0], b.pos[2] + 1, 2.4));
  until(w, "look");
  assert.ok(w.boss!.bomb(w, b.pos[0], b.pos[2] + 1, 2.4));
});

test("the entrance shows the whole trick, and nobody can be hurt in it", () => {
  const w = createWorld(setup({ world: "felt", pals: 42, from: { wave: 3, bossStage: 1 } }));
  const acts = new Set<string>();
  const ate: number[] = [];
  let yarn = false;
  const l = run(w, 14, { action: true }, () => {
    if (w.state.boss) {
      acts.add(boss(w).act);
      if (boss(w).x.gulp >= 0) ate.push(boss(w).x.gulp);
      if (boss(w).parts![0].act === "fly") yarn = true;
      if (boss(w).act === "show" || boss(w).act === "rise") assert.equal(w.state.warnings.length, 0);
    }
    return w.state.phase === "boss";
  });
  assert.deepEqual([...acts], ["rise", "show", "hungry"]);
  assert.ok(yarn && Math.max(...ate) > 0.95 && Math.min(...ate) < 0.05);
  for (const what of ["show", "swallow", "sick"]) assert.equal(l.all.filter((x) => x.e.type === "boss" && x.e.what === what).length, 1, what);
  assert.ok(!hurt(w, l));
});

test("jail, a slip through the floor, a new hole, and after the third time the level is won", () => {
  const w = fight();
  const b = boss(w);
  for (let n = 1; n <= 3; n++) {
    assert.equal(b.stage, n);
    assert.equal(b.x.need, n === 1 ? 1 : 2);
    w.boss!.jailed(w, -1);
    if (n === 3) break;
    until(w, "slip", 3);
    const l = until(w, "shake", 3);
    assert.ok(did(l, "shake"));
    assert.ok(HOLES.some(([x, z]) => x === b.pos[0] && z === b.pos[2]));
    assert.equal(b.size, 1);
    w.state.warnings.length = 0;
  }
  run(w, 4, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("whoever drops him far from a hole sees him creep away, and he comes up again with one pepper to go", () => {
  const w = fight(2);
  const b = boss(w);
  b.pos[0] = 0;
  b.pos[2] = 10;
  w.boss!.plopped(w, -1);
  put(active(w), -14, -4);
  const l = until(w, "shake", 8);
  assert.ok(did(l, "wake") && did(l, "down"));
  assert.ok(HOLES.some(([x, z]) => x === b.pos[0] && z === b.pos[2]));
  assert.equal(b.x.hits, 1);
});

test("he never keeps the ball: it is back at the foot of the hero after some seconds, whatever happens", () => {
  for (const [who, stage, round] of [["masher", 1, 1], ["beginner", 1, 1], ["masher", 3, 1], ["average", 2, 1], ["beginner", 2, 2], ["beginner", 1, 3], ["average", 3, 3]] as const) {
    for (let seed = 1; seed <= 4; seed++) {
      const w = createWorld(setup({ world: "felt", round, seed, pals: 42, from: { wave: 3, bossStage: stage } }));
      const hand = PLAYERS[who](seed);
      const camera = createCamera();
      let away = 0;
      while (w.state.time < 120 && w.state.phase !== "won" && w.state.phase !== "lost") {
        step(w, hand(w.state, camera(w.state)));
        away = w.state.ball.state === "ready" ? 0 : away + 1 / 60;
        assert.ok(away < 6.5, `${who} ${round} ${seed}: ${away.toFixed(1)} s in ${w.state.boss?.act}`);
      }
    }
  }
});

test("round 2: he is wary, a pepper counts only while his mouth stands open, and sprinkles open it at once", () => {
  const w = fight(1, { round: 2 });
  const b = boss(w);
  run(w, 0.05);
  assert.equal(w.state.prop, "pepper-3", "he is hungry");
  until(w, "look");
  const i = w.spec.props.findIndex((_, k) => freeWay(w, k, b.pos[0], b.pos[2]));
  beside(w, w.spec.props[i].id);
  run(w, 0.05);
  assert.equal(b.act, "look");
  assert.equal(w.state.prop, null, "his mouth is shut");
  assert.ok(w.boss!.bomb(w, b.pos[0], b.pos[2] + 1, 2.4));
  run(w, 0.05);
  assert.equal(b.act, "yum");
  assert.equal(w.state.prop, w.spec.props[i].id);
});

test("round 2: the sign asks for the bomb hero, then for sprinkles, and stops when he has done it twice", () => {
  const w = fight(1, { round: 2 });
  const partner = units(w).find((u) => u.id === w.state.partner)!;
  assert.notEqual(partner.kind, active(w).kind);
  const at = (kind: string) => {
    if (active(w).kind !== kind) run(w, 0.1, { swap: true });
    run(w, 0.05);
    w.state.warnings.length = 0;
    return w.state.hint;
  };
  until(w, "look");
  const bomb = active(w).kind === "sprinkle" ? partner.kind : active(w).kind;
  assert.equal(at(bomb), "swap");
  assert.equal(at("sprinkle"), "candy");
  w.hints.candy.done = 2;
  assert.notEqual(at("sprinkle"), "candy");
});

test("rounds 2 and 3, stage 3: two holes tremble with a ring each, and only the right one throws anybody", () => {
  for (const round of [2, 3]) for (const right of [false, true]) {
    const w = fight(3, { round });
    until(w, "shake");
    const b = boss(w);
    assert.ok(b.x.fake >= 0 && b.x.fake !== b.x.hole);
    assert.equal(w.state.warnings.length, 2);
    assert.notEqual(w.state.hint, "pepper", "the arrow does not tell which one it is");
    const [x, z] = HOLES[right ? b.x.hole : b.x.fake];
    put(active(w), x + 0.4, z);
    const l = run(w, 3, {}, () => b.act === "up");
    assert.equal(hurt(w, l), right, `round ${round}`);
    assert.equal(b.x.fake, -1);
    assert.equal(w.state.warnings.length, 0);
  }
  const one = fight(3);
  until(one, "shake");
  assert.equal(boss(one).x.fake, -1, "in round 1 only one trembles");
});

test("round 3: he dives from the first pepper and comes up in the same hole, and the next one counts", { skip: "Round 3 cannot be reached any more: one level, one boss. The aim goes to the nearest now." }, () => {
  const w = fight(1, { round: 3 });
  const b = boss(w);
  const hole = b.x.hole;
  const l = run(w, 6, tap, () => b.act === "up");
  assert.ok(has(l, "propOff") && did(l, "dive") && did(l, "miss") && !did(l, "taste"));
  until(w, "hungry", 3);
  assert.equal(b.x.hole, hole);
  assert.equal(b.x.hits, 0);
  const i = w.spec.props.findIndex((p, k) => p.id !== "pepper-3" && freeWay(w, k, b.pos[0], b.pos[2]));
  beside(w, w.spec.props[i].id);
  run(w, 3, {}, () => w.state.ball.state === "ready");
  run(w, 0.05);
  const more = run(w, 3, tap, () => b.act === "swallow");
  assert.ok(did(more, "taste") && !did(more, "dive"));
});

test("round 3: Grab pulls the loose thread. He cannot dive then, and stays up until both peppers were in his mouth", () => {
  const w = fight(2, { round: 3 });
  const b = boss(w);
  until(w, "under");
  assert.equal(b.parts![1].act, "none");
  run(w, 20, () => {
    active(w).mind.safe = 1;
    return {};
  }, () => b.act === "hungry");
  const t = b.parts![1];
  assert.equal(t.act, "out");
  put(active(w), t.pos[0] + 1, t.pos[2] + 0.5);
  run(w, 0.05);
  assert.equal(w.state.grabs, "grab");
  assert.equal(w.state.grabTarget, -3);
  const l = run(w, 0.5, take);
  assert.ok(did(l, "thread"));
  assert.equal(b.act, "tied");
  assert.equal(active(w).carries, undefined, "nobody carries a thread");
  const near = w.spec.props.map((p, i) => ({ p, i })).filter(({ i }) => freeWay(w, i, b.pos[0], b.pos[2]));
  beside(w, near[0].p.id);
  const one = run(w, 4, tap, () => b.act === "sick");
  assert.ok(did(one, "taste") && !did(one, "dive"));
  until(w, "tied", 2);
  assert.equal(b.x.hits, 1);
  beside(w, near[1].p.id);
  run(w, 3, {}, () => w.state.ball.state === "ready");
  run(w, 0.05);
  run(w, 2, tap);
  until(w, "dizzy", 5);
  assert.equal(b.act, "dizzy");
  assert.equal(t.act, "none");
});

test("whoever pulls the thread while he still has the ball gets it back", () => {
  const w = fight(1, { round: 3 });
  const b = boss(w);
  until(w, "look", 20);
  run(w, 20, () => {
    active(w).mind.safe = 1;
    return {};
  }, () => b.act === "hungry");
  b.x.holds = 1;
  assert.ok(w.boss!.pull!(w, -3));
  run(w, 3, {}, () => w.state.ball.state === "ready");
  assert.equal(w.state.ball.state, "ready");
  assert.equal(b.x.holds, 0);
});

test("round 3: the sign for the thread comes with the first dive from anywhere, and then takes turns with the arrow to a pepper", { skip: "Round 3 cannot be reached any more: one level, one boss. The aim goes to the nearest now." }, () => {
  const w = fight(1, { round: 3 });
  const b = boss(w);
  const l = run(w, 6, tap, () => b.act === "hungry" && b.x.dived === 1);
  assert.ok(did(l, "dive"));
  assert.ok(b.dur > 5.5, "he stays up long enough to get there");
  const shown = () => {
    // Far away, and not at a pepper.
    put(active(w), b.pos[0] < 0 ? 12 : -12, 13);
    active(w).mind.safe = 1;
    w.state.warnings.length = 0;
    run(w, 0.02);
    return w.state.hint;
  };
  const seen: (string | null)[] = [shown()];
  for (let i = 0; i < 3; i++) {
    until(w, "under");
    run(w, 20, () => {
      put(active(w), b.pos[0] < 0 ? 12 : -12, 13);
      // Nobody gets hurt, so nobody has to be rescued.
      for (const u of units(w)) u.mind.safe = 1;
      return {};
    }, () => b.act === "hungry");
    seen.push(shown());
  }
  assert.deepEqual(seen, ["pull", "pepper", "pull", "pepper"]);
  w.hints.pull.done = 2;
  b.x.calls = 1;
  assert.notEqual(shown(), "pull", "whoever has done it twice knows it");
});

test("round 3: slow players and beginners who follow the sign pull the thread", () => {
  for (const who of ["slow", "beginner"]) {
    let pulls = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const w = createWorld(setup({ world: "felt", round: 3, seed, pals: 42, from: { wave: 3, bossStage: 1 } }));
      const hand = PLAYERS[who](seed);
      const camera = createCamera();
      let mine = 0;
      while (w.state.time < 500 && !mine && w.state.phase !== "lost" && w.state.phase !== "won") {
        step(w, hand(w.state, camera(w.state)));
        if (w.state.events.some((e) => e.type === "boss" && e.what === "thread")) mine++;
      }
      if (mine) pulls++;
    }
    assert.ok(pulls >= 7, `${who}: ${pulls} of 8`);
  }
});

test("in stages 2 and 3 the second pepper wants a kick from near, and the arrow leads there", () => {
  for (const stage of [1, 2, 3]) {
    const w = fight(stage);
    const p = w.spec.props[plant(w, "pepper-3")].pos;
    for (const hits of [0, 1]) {
      boss(w).x.hits = hits;
      boss(w).x.wide = 1;
      Object.assign(boss(w), { act: "hungry", t: 0, dur: 9 });
      put(active(w), p[0] + 3.8, p[2] + 0.5).heading = -1.5;
      run(w, 0.05);
      const near = stage > 1 && hits === 1;
      assert.equal(w.state.prop, near ? null : "pepper-3", `stage ${stage}, ${hits} before`);
      assert.equal(w.state.hint, "pepper");
      assert.equal(w.state.hintAt, p);
      beside(w);
      run(w, 0.5);
      assert.equal(w.state.prop, "pepper-3", `stage ${stage}, ${hits} before, near: ${w.state.target} ${boss(w).act} ${active(w).pos}`);
    }
  }
  // Also a ball that meets the plant from far away only makes it swing.
  const w = fight(2);
  const p = w.spec.props[plant(w, "pepper-3")].pos;
  boss(w).x.hits = 1;
  put(active(w), p[0] + 3.8, p[2] + 0.5).heading = -1.5;
  run(w, 0.05);
  kick(w, active(w));
  run(w, 1);
  assert.ok(w.kick.id > 0);
  assert.equal(w.state.peppers!.length, 0);
  assert.equal(boss(w).x.hits, 1);
});
