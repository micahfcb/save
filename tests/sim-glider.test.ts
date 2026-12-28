import assert from "node:assert/strict";
import { test } from "node:test";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { papersky } from "../src/sim/levels/papersky.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { blows, laneOf, skyOf, wrongFan } from "../src/sim/wind.ts";
import type { World } from "../src/sim/world.ts";
import { BOARDS, FANS } from "../src/worlds/papersky.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "papersky", pals: 5, from: { wave: 4, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 40) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
/** Stands before a fan and kicks it once. */
function kickFan(w: World, i: number): string[] {
  const p = FANS[i].pos;
  const seen: string[] = [];
  active(w).mind.safe = 1;
  put(active(w), p[0] - (i ? 2.5 : 0), p[2] + 3).heading = i ? 0.7 : 0;
  run(w, 1.6, (t) => {
    for (const e of w.state.events) if (e.type === "boss") seen.push(e.what);
    return { action: t > 0.3 && t < 0.4 };
  });
  return seen;
}
function turnAll(w: World): void {
  for (let n = 0; n < 9 && wrongFan(w) >= 0; n++) kickFan(w, wrongFan(w));
  assert.equal(wrongFan(w), -1);
}
function kickHim(w: World, left: number): void {
  const b = w.state.boss!;
  const o = BOARDS[b.x.board];
  active(w).mind.safe = 9;
  put(active(w), o.pos[0] + Math.sin(o.heading) * 7, o.pos[2] - Math.cos(o.heading) * 7).heading = o.heading + Math.PI;
  run(w, 5, (t) => ({ action: t % 1.5 > 0.4 && t % 1.5 < 0.5 }), () => b.x.left < left);
  assert.equal(b.x.left, left - 1);
}

test("the waves: never more than eight at once, and three kinds of bad guys", () => {
  assert.ok(papersky[0].waves.every((v) => v.length <= 8));
  assert.ok(new Set(papersky[0].waves.flat()).size >= 3);
});

test("every board can be reached by the wind, and the chain of two fans as well", () => {
  for (const n of [1, 2, 3] as const) {
    const w = start(n);
    turnAll(w);
    assert.equal(laneOf(w, n === 2 ? 1 : 0).end, "board", `stage ${n}`);
    if (n === 2) assert.equal(laneOf(w, 0).end, "fan");
  }
});

test("the show is harmless and shows the whole trick once, in less than six seconds", () => {
  const w = createWorld(setup({ world: "papersky", pals: 5, from: { wave: 4, bossStage: 1 } }));
  const seen = new Set<string>();
  let time = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.boss) time += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  assert.ok(["sheet", "fold", "ready", "buzz", "blown", "stuck", "pop"].every((e) => seen.has(e)), [...seen].join());
  assert.ok(time <= 6, `${time}`);
  const b = w.state.boss!;
  assert.deepEqual([b.x.demo, b.x.left, b.stage], [0, 3, 1]);
  assert.equal(wrongFan(w), 0);
});

test("three creases: turn the fan, he sticks in the board, kick him, and then the ball goes to jail", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const left of [3, 2, 1]) {
    until(w, "circle");
    assert.deepEqual([b.x.left, b.stage, b.x.form], [left, 4 - left, 3 - left]);
    turnAll(w);
    active(w).mind.safe = 9;
    until(w, "stuck", 12);
    kickHim(w, left);
  }
  until(w, "dizzy", 5);
  put(active(w), b.pos[0], b.pos[2] + 1.4);
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  assert.equal(active(w).carries, -1, `${b.act} ${w.state.grabs}`);
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("a kick at him while he flies costs him nothing, and the wrong wind makes him laugh", () => {
  const w = start(1);
  const b = until(w, "circle");
  let laughs = 0;
  run(w, 14, (t) => {
    active(w).mind.safe = 1;
    laughs += w.state.events.filter((e) => e.type === "boss" && e.what === "loopy").length;
    put(active(w), 12, 9).heading = Math.atan2(b.pos[0] - 12, 9 - b.pos[2]);
    return { action: t % 1 < 0.1 };
  });
  assert.equal(b.x.left, 3);
  assert.ok(laughs > 0);
});

test("whoever hammers the fan never makes any wind", () => {
  const w = start(1);
  put(active(w), 0, 2).heading = 0;
  run(w, 2.5, (t) => ({ action: t % 0.5 < 0.1 }));
  let wind = 0;
  run(w, 12, (t) => {
    active(w).mind.safe = 1;
    put(active(w), 0, 2).heading = 0;
    if (blows(w, 0)) wind++;
    return { action: t % 0.5 < 0.1 };
  });
  assert.ok(wind < 12 * 60 * 0.25, `${wind}`);
  assert.equal(w.state.boss!.x.left, 3);
});

test("in the third round the board flies to the other side, but never when the wind is right", () => {
  const w = start(3);
  const b = until(w, "circle");
  const was = b.x.board;
  let hops = 0;
  run(w, 25, () => {
    active(w).mind.safe = 1;
    put(active(w), 17, 15);
    hops += w.state.events.filter((e) => e.type === "boss" && e.what === "hop").length;
    return {};
  }, () => hops > 0);
  assert.equal(hops, 1);
  assert.notEqual(b.x.board, was);
  turnAll(w);
  const now = skyOf(w).board;
  until(w, "stuck", 12);
  assert.equal(skyOf(w).board, now);
});

test("he shows his dive long before, whoever flies aside is not hit", () => {
  for (const n of [1, 2, 3] as const) for (const away of [false, true]) {
    const w = start(n);
    const a = active(w);
    let shown = 9;
    let dives = 0;
    let hits = 0;
    put(a, 3, 12);
    run(w, 60, () => {
      const d = w.state.warnings[0];
      if (d) shown = Math.min(shown, d.dur);
      for (const e of w.state.events) {
        if (e.type === "boss" && e.what === "swoop") dives++;
        if (e.type === "squashed" && e.unit === a.id) hits++;
      }
      return away && d && d.t > 0.65 && covers(d, a.pos[0], a.pos[2], 0.5) ? input({ move: [a.pos[0] > 0 ? -1 : 1, 0] }) : input();
    }, () => dives > 0);
    assert.equal(dives, 1, `stage ${n}`);
    assert.ok(shown >= 1.4, `${shown}`);
    run(w, 0.1);
    if (away) assert.equal(hits, 0, `stage ${n}`);
    else assert.ok(a.act === "squashed" || hits > 0 || a.cracked, `stage ${n}: whoever stands there is hit`);
  }
});

test("between two fans the thumb chooses", () => {
  for (const to of [0, 1]) {
    const w = start(2);
    until(w, "circle");
    run(w, 1);
    const a = active(w);
    const f = FANS[to].pos;
    const o = FANS[1 - to].pos;
    a.mind.safe = 3;
    // A little nearer to the other one.
    put(a, f[0] * 0.45 + o[0] * 0.55, f[2] * 0.45 + o[2] * 0.55 + 1.5).heading = Math.atan2(f[0] - a.pos[0], a.pos[2] - f[2]);
    const was = [...skyOf(w).notch];
    const l = Math.hypot(f[0] - a.pos[0], f[2] - a.pos[2]);
    const move: [number, number] = [(f[0] - a.pos[0]) / l, (a.pos[2] - f[2]) / l];
    run(w, 1, (t) => ({ move: t < 0.35 ? move : [0, 0], action: t > 0.15 && t < 0.25 }));
    assert.ok(skyOf(w).notch[to] > was[to] && skyOf(w).notch[1 - to] === was[1 - to], `to ${to}: ${was} ${skyOf(w).notch}`);
  }
});

test("signs: the fan, the kick when his nose sticks, grab at the end", () => {
  const w = start(1);
  put(active(w), 0, 12);
  active(w).mind.safe = 99;
  run(w, 5, {}, () => w.state.hint === "fan");
  assert.equal(w.state.hint, "fan");
  assert.deepEqual(w.state.hintAt, FANS[0].pos);
  turnAll(w);
  const b = until(w, "stuck", 12);
  run(w, 0.3);
  assert.equal(w.state.hint, "kick");
  b.x.left = 1;
  kickHim(w, 1);
  until(w, "dizzy", 5);
  run(w, 2.3);
  assert.equal(w.state.hint, "grab");
});

test("whoever does not get it sees his partner turn the fan, and the kick is his own", () => {
  const w = start(1);
  const b = w.state.boss!;
  let shown = 0;
  run(w, 120, () => {
    active(w).mind.safe = 1;
    put(active(w), 17, 15);
    shown += w.state.events.filter((e) => e.type === "boss" && e.what === "stuck").length;
    return input({ move: [0.2, 0] });
  }, () => shown > 0);
  assert.ok(shown > 0);
  run(w, 4);
  assert.equal(b.x.left, 3, "she never does it alone");
});

test("in a wave the right wind carries bad guys into the board, also one behind his lid", () => {
  const w = stage(0, 14, { world: "papersky", from: { wave: 1 } });
  w.state.units.filter((u) => u.side === "crook").forEach((u, i) => put(w.byId.get(u.id)!, 12, 10 + i));
  while (wrongFan(w) >= 0) kickFan(w, 0);
  run(w, 1.5, {}, () => blows(w, 0));
  const l = laneOf(w, 0);
  const c = crook(w, "shield", FANS[0].pos[0] + l.dx * 4, FANS[0].pos[2] + l.dz * 4);
  const seen: string[] = [];
  run(w, 2, () => {
    for (const e of w.state.events) if (e.type === "boss") seen.push(e.what);
    return {};
  });
  assert.ok(seen.includes("whoosh") && seen.includes("splat"), seen.join());
  assert.equal(c.act, "dizzy");
});

test("beginners and average players win, and nobody wins without a thought", () => {
  for (const [who, least, most] of [["beginner", 40, 40], ["average", 40, 40], ["slow", 38, 40], ["masher", 0, 0], ["tapper", 0, 0], ["circler", 0, 0], ["holder", 0, 0], ["none", 0, 0]] as const) {
    let won = 0;
    for (let seed = 1; seed <= (least ? 40 : 10); seed++) if (play(setup({ world: "papersky", seed, pals: 42, from: { wave: 4, bossStage: 1 } }), who, who === "slow" ? 900 : 300).end === "won") won++;
    assert.ok(won >= least && won <= most, `${who}: ${won}`);
  }
});

test("a step of the fight is far below its budget", () => {
  const w = start(3, { pals: 42 });
  const hand = PLAYERS.beginner(1);
  const camera = createCamera();
  const from = performance.now();
  for (let i = 0; i < 60 * 30; i++) step(w, hand(w.state, camera(w.state)));
  assert.ok((performance.now() - from) / 1800 < 1.5);
});

test("the three paper planes of the hero seek three bad guys, also one behind his lid", () => {
  const w = stage(0, 12, { world: "papersky", team: ["glider", "lamine"] });
  active(w).heading = 0;
  const all = [crook(w, "shield", 0, 5), crook(w, "sneak", 4, 7), crook(w, "sneak", -4, 7)];
  run(w, 4, (t) => ({ action: t > 0.2 && t < 0.3 }), () => all.every((u) => u.act === "dizzy"));
  assert.deepEqual(all.map((u) => u.act), ["dizzy", "dizzy", "dizzy"]);
});
