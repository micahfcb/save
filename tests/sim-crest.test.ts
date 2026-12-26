import assert from "node:assert/strict";
import { test } from "node:test";
import { downOnes } from "../src/sim/banners.ts";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { tapestry } from "../src/sim/levels/tapestry.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { HANGS } from "../src/worlds/tapestry.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "tapestry", pals: 5, from: { wave: 4, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 40) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
/** Goes to a cord and pulls it once. */
function pull(w: World, i: number): string[] {
  const c = HANGS[i].cord;
  const seen: string[] = [];
  active(w).mind.safe = 1;
  put(active(w), c[0], c[2] + 0.6).heading = 0;
  run(w, 0.7, (t) => {
    for (const e of w.state.events) if (e.type === "boss") seen.push(e.what);
    return { grab: t > 0.05 && t < 0.15 };
  });
  return seen;
}
function kick(w: World): void {
  const b = w.state.boss!;
  put(active(w), b.pos[0] * 0.5, b.pos[2] + 5).heading = Math.atan2(b.pos[0] * 0.5, 5);
  run(w, 5, (t) => ({ action: t % 1.5 > 0.4 && t % 1.5 < 0.5 }), () => b.act === "ruffled");
  assert.equal(b.act, "ruffled");
}

test("the waves: never more than eight at once, and banners from the first one on", () => {
  assert.ok(tapestry[0].waves.every((v) => v.length <= 8));
  assert.ok(new Set(tapestry[0].waves.flat()).size >= 3);
});

test("the show is harmless, he hides once and is found once, and nothing is left behind", () => {
  const w = createWorld(setup({ world: "tapestry", pals: 5, from: { wave: 4, bossStage: 1 } }));
  const seen = new Set<string>();
  let time = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.boss) time += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
  }
  assert.ok(["rise", "tada", "sneak", "gone", "found"].every((e) => seen.has(e)), [...seen].join());
  assert.ok(time <= 6, `${time}`);
  const b = w.state.boss!;
  assert.deepEqual([b.x.demo, b.x.left, b.x.hide, b.stage], [0, 3, 0, 1]);
});

test("three feathers: found by his cord, one kick each, then he is lifted and the level is won", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const left of [3, 2, 1]) {
    until(w, "hid");
    assert.deepEqual([b.x.left, b.stage], [left, 4 - left]);
    // At the third banner he may run on when somebody comes near.
    for (let i = 0; i < 6 && b.act !== "found"; i++) {
      run(w, 3, {}, () => b.act === "hid");
      pull(w, b.x.at);
    }
    assert.equal(b.act, "found");
    assert.equal(w.state.props[b.x.at].on > 0, true);
    kick(w);
    assert.equal(b.x.left, left - 1);
  }
  until(w, "dizzy", 5);
  put(active(w), b.pos[0], b.pos[2] + 1.4);
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  assert.equal(active(w).carries, -1, `${b.act} ${w.state.grabs}`);
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("a kick does nothing before he is found, and a wrong cord makes him laugh", () => {
  const w = start(1);
  const b = until(w, "hid");
  const h = HANGS[b.x.at];
  run(w, 4, (t) => {
    active(w).mind.safe = 1;
    put(active(w), h.stand[0] + h.fx * 4, h.stand[2] + h.fz * 4).heading = Math.atan2(-h.fx, h.fz);
    return { action: t % 1 < 0.1 };
  });
  assert.equal(b.x.left, 3);
  const wrong = downOnes(w).find((i) => i !== b.x.at)!;
  assert.ok(pull(w, wrong).includes("empty"));
  assert.equal(b.x.left, 3);
  assert.ok(b.x.laugh > 0);
});

test("a bad guy with purple shoes hides in stage 2 and 3, and falls out of his banner", () => {
  for (const n of [2, 3] as const) {
    const w = start(n);
    until(w, "hid");
    const i = w.state.props.findIndex((p) => p.left === 1);
    assert.ok(i >= 0, `stage ${n}`);
    assert.notEqual(i, w.state.boss!.x.at);
    assert.ok(pull(w, i).includes("decoy"));
    assert.ok(w.state.units.some((u) => u.side === "crook"));
  }
});

test("in stage 3 he runs from banner to banner twice, then he is out of breath", () => {
  const w = start(3);
  const b = until(w, "hid");
  let runs = 0;
  run(w, 20, () => {
    runs += w.state.events.filter((e) => e.type === "boss" && e.what === "dash").length;
    const h = HANGS[b.x.at];
    put(active(w), h.stand[0] + h.fx * 3, h.stand[2] + h.fz * 3);
    return {};
  }, () => b.x.pants > 0);
  assert.equal(runs, 2);
  assert.equal(b.x.pants, 1);
  pull(w, b.x.at);
  assert.equal(b.act, "found");
});

test("he shows his run long before, whoever steps aside is not hit", () => {
  for (const n of [1, 2, 3] as const) for (const away of [false, true]) {
    const w = start(n);
    const a = active(w);
    let shown = 9;
    let ran = 0;
    let hits = 0;
    put(a, 0, -1);
    run(w, 40, () => {
      const d = w.state.warnings[0];
      if (d) shown = Math.min(shown, d.dur);
      for (const e of w.state.events) {
        if (e.type === "boss" && e.what === "charge") ran++;
        if (e.type === "squashed" && e.unit === a.id) hits++;
      }
      return away && d && d.t > 0.55 && covers(d, a.pos[0], a.pos[2], 0.5) ? input({ move: [w.state.boss!.pos[0] < 0 ? -0.7 : 0.7, 0.7] }) : input();
    }, () => ran > 0);
    assert.equal(ran, 1, `stage ${n}`);
    assert.ok(shown >= 1.4, `${shown}`);
    run(w, 0.1);
    if (away) assert.equal(hits, 0, `stage ${n}`);
    else assert.ok(a.act === "squashed" || hits > 0 || a.cracked, `stage ${n}: whoever stands there is hit`);
    run(w, 3);
    assert.equal(w.state.warnings.length, 0);
  }
});

test("between two cords the thumb chooses", () => {
  for (const [i, j] of [[0, 1], [1, 2], [3, 4], [4, 5]]) for (const [to, from] of [[i, j], [j, i]]) {
    const w = start(3);
    run(w, 8, {}, () => HANGS.every((_, k) => downOnes(w).includes(k)));
    const [c, o] = [HANGS[to].cord, HANGS[from].cord];
    const a = active(w);
    a.mind.safe = 1;
    // A little nearer to the other one.
    put(a, c[0] * 0.44 + o[0] * 0.56, c[2] * 0.44 + o[2] * 0.56).heading = Math.atan2(c[0] - o[0], -(c[2] - o[2]));
    run(w, 0.7, (t) => ({ grab: t > 0.05 && t < 0.15 }));
    assert.ok(!downOnes(w).includes(to) && downOnes(w).includes(from), `from ${from} to ${to}`);
  }
});

test("signs: the cord of his banner, the kick when he stands there, grab at the end", () => {
  const w = start(1);
  const b = until(w, "hid");
  put(active(w), 0, 12);
  run(w, 5, {}, () => w.state.hint === "cord");
  assert.equal(w.state.hint, "cord");
  assert.deepEqual(w.state.hintAt, HANGS[b.x.at].cord);
  pull(w, b.x.at);
  assert.equal(w.state.hint, "kick");
  b.x.left = 1;
  kick(w);
  until(w, "dizzy", 5);
  run(w, 2.3);
  assert.equal(w.state.hint, "grab");
});

test("whoever does not get it sees his partner pull the cord, and the kick is his own", () => {
  const w = start(1);
  const b = w.state.boss!;
  let shown = 0;
  run(w, 120, () => {
    active(w).mind.safe = 1;
    put(active(w), 17, 15);
    shown += w.state.events.filter((e) => e.type === "boss" && e.what === "found").length;
    return input({ move: [0.2, 0] });
  }, () => shown > 0);
  assert.ok(shown > 0);
  run(w, 4);
  assert.equal(b.x.left, 3, "she never does it alone");
});

test("beginners and average players win, and nobody wins without a thought", () => {
  for (const [who, least, most] of [["beginner", 40, 40], ["average", 40, 40], ["slow", 38, 40], ["masher", 0, 0], ["tapper", 0, 0], ["circler", 0, 0], ["holder", 0, 0], ["none", 0, 0]] as const) {
    let won = 0;
    for (let seed = 1; seed <= (least ? 40 : 10); seed++) if (play(setup({ world: "tapestry", seed, pals: 42, from: { wave: 4, bossStage: 1 } }), who, who === "slow" ? 900 : 300).end === "won") won++;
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

test("the gust of the hero tickles up to three, also one behind his lid, and nothing hits him meanwhile", () => {
  const w = stage(0, 12, { world: "tapestry", team: ["crest", "lamine"] });
  active(w).heading = 0;
  const all = [crook(w, "shield", 0, 7), crook(w, "sneak", 0.8, 5), crook(w, "sneak", -0.6, 3.4)];
  run(w, 3, (t) => ({ action: t > 0.2 && t < 0.3 }), () => all.every((u) => u.act === "dizzy"));
  assert.deepEqual(all.map((u) => u.act), ["dizzy", "dizzy", "dizzy"]);
  assert.ok(active(w).mind.safe > 0);
});
