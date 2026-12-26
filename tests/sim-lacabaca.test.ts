import assert from "node:assert/strict";
import { test } from "node:test";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { DRUM, songland } from "../src/sim/levels/songland.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { CORNERS, PADS, PAD_R } from "../src/worlds/songland.ts";
import { active, crook, input, put, run, setup, stage, units } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "songland", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const boss = (w: World) => w.state.boss!;
const until = (w: World, act: string, most = 40) => {
  run(w, most, {}, () => boss(w).act === act);
  assert.equal(boss(w).act, act);
  return boss(w);
};
const next = (w: World) => boss(w).parts![boss(w).x[`ord${boss(w).x.done}`]];
const off = (w: World) => put(active(w), 0, 9);
/** Somebody is there, but goes nowhere: whoever does nothing at all for a while is thought to be away. */
const stroll = (w: World, more: object = {}) => () => {
  off(w);
  return input({ move: [0, 1], ...more });
};
/** Puts the hero onto the pads of the song in turn, or onto a wrong one. */
function sayNext(w: World, right = true): void {
  const p = right ? next(w) : boss(w).parts!.find((q) => q !== next(w) && q.act === "rest")!;
  put(active(w), p.pos[0], p.pos[2]);
  step(w, input());
  off(w);
  step(w, input());
}
const answer = (w: World) => {
  while (boss(w).x.ear && boss(w).x.done < boss(w).x.n) sayNext(w);
};
const kick = (w: World) => {
  const b = until(w, "woozy");
  put(active(w), b.pos[0], b.pos[2] + 5).heading = 0;
  run(w, 4.5, (t) => ({ action: t % 1.5 > 1 && t % 1.5 < 1.1 }), () => b.act === "toot");
  assert.equal(b.act, "toot");
};

test("the waves: few enough at once, and every pad can be played", () => {
  for (const waves of [songland[0].waves, songland[0].gentle!]) assert.ok(waves.every((v) => v.length <= 8));
  assert.ok(songland[0].waves.flat().length >= 16);
  PADS.forEach((id, i) => {
    const w = createWorld(setup({ world: "songland" }));
    run(w, 30, {}, () => w.state.phase === "wave");
    const [x, , z] = CORNERS[i];
    const c = crook(w, "sneak", x + 2.5, z);
    put(active(w), x, z);
    step(w, input());
    const p = w.state.idea!.parts[i];
    assert.deepEqual([p.id, p.act, c.act], [id, "good", "dizzy"]);
    // It rests then: whoever stays on it does not play it again.
    const log = run(w, DRUM.again - 1);
    assert.ok(!log.all.some((e) => e.e.type === "boss" && e.e.what === "tone"));
  });
});

test("the show is harmless, plays two tones, and leaves nothing behind", () => {
  const w = createWorld(setup({ world: "songland", pals: 42, from: { wave: 3, bossStage: 1 } }));
  let right = 0;
  let jig = false;
  while (w.state.phase !== "boss") {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) {
      assert.notEqual(e.type, "squashed");
      if (e.type === "boss" && e.what === "right") right++;
    }
    jig ||= w.state.boss?.act === "jig";
  }
  assert.ok(jig);
  assert.equal(right, 2);
  assert.deepEqual([boss(w).x.demo, boss(w).x.done], [0, 0]);
  assert.ok(boss(w).parts!.every((p) => p.act === "rest"));
});

test("three horns: a longer song for each, one kick each, then he is lifted and the level is won", () => {
  const w = start(1);
  const b = boss(w);
  for (const n of [2, 3, 4]) {
    off(w);
    until(w, "listen");
    assert.deepEqual([b.x.n, b.stage, b.x.left], [n, n - 1, 5 - n]);
    assert.equal(new Set([b.x.ord0, b.x.ord1, b.x.ord2, b.x.ord3].slice(0, n)).size, n, "no word twice");
    answer(w);
    assert.equal(b.act, "jig");
    kick(w);
  }
  until(w, "dizzy", 5);
  put(active(w), b.pos[0], b.pos[2] + 1.5);
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("a wrong pad: he laughs and sings the same song again, slower", () => {
  const w = start(2);
  const b = until(w, "listen");
  const song = [b.x.ord0, b.x.ord1, b.x.ord2].join();
  const beat = b.x.beat;
  sayNext(w);
  assert.equal(b.x.done, 1);
  sayNext(w, false);
  assert.equal(b.act, "wrong");
  until(w, "listen");
  assert.equal([b.x.ord0, b.x.ord1, b.x.ord2].join(), song);
  assert.equal(b.x.done, 0);
  assert.ok(b.x.beat > beat);
});

test("a kick before he dances does nothing, and a bomb counts as a kick", () => {
  const w = start(1);
  const b = until(w, "listen");
  put(active(w), b.pos[0], b.pos[2] + 5).heading = 0;
  run(w, 1, (t) => ({ action: t < 0.1 }));
  assert.equal(b.x.left, 3);
  off(w);
  answer(w);
  until(w, "woozy");
  if (active(w).kind !== "sprinkle") step(w, input({ swap: true }));
  run(w, 1.2);
  put(active(w), b.pos[0], b.pos[2] + 3.5).heading = 0;
  run(w, 2, (t) => ({ action: t > 0.1 && t < 0.2 }), () => b.x.left === 2);
  assert.equal(b.x.left, 2);
});

test("whoever does not kick gets the same song again", () => {
  const w = start(1);
  const b = until(w, "listen");
  const song = [b.x.ord0, b.x.ord1].join();
  answer(w);
  until(w, "wake", 14);
  until(w, "listen");
  assert.equal([b.x.ord0, b.x.ord1].join(), song);
  assert.equal(b.x.left, 3);
});

test("in the last stage the pads change places, two and two, and end in the four corners", () => {
  for (let seed = 1; seed < 7; seed++) {
    const w = start(3, { seed });
    const b = until(w, "hop");
    const before = b.parts!.map((p) => p.pos.join());
    until(w, "sing");
    const after = b.parts!.map((p) => p.pos.join());
    assert.deepEqual([...after].sort(), CORNERS.map((c) => c.join()).sort());
    assert.ok(after.every((p, i) => p !== before[i]));
  }
});

test("a drive is shown long before, hits whoever stays, and never whoever steps onto a pad", () => {
  for (const s of [2, 3] as const) for (const safe of [false, true]) {
    const w = start(s, { pals: 0 });
    const a = active(w);
    const b = until(w, "rev", 60);
    const m = w.state.warnings[0];
    assert.ok(m.dur >= 1.6);
    assert.ok(CORNERS.every(([x, , z]) => !covers(m, x, z, 0.5)), "no pad lies on a road");
    put(a, safe ? CORNERS[2][0] : (b.pos[0] + b.x.gx) / 2, safe ? CORNERS[2][2] : 1.1);
    a.mind.safe = 0;
    const log = run(w, 4, {}, () => b.act !== "rev" && b.act !== "drive");
    assert.equal(log.all.some((e) => e.e.type === "squashed" && e.e.unit === a.id), !safe, `stage ${s}`);
  }
});

test("the last word while he leaps: he comes down before he can be kicked", () => {
  const w = start(3);
  const b = until(w, "listen");
  while (b.x.done < 3) sayNext(w);
  active(w).mind.safe = 1;
  run(w, 30, stroll(w), () => b.act === "leap" && b.t > 0.4);
  assert.ok(b.pos[1] > 3);
  sayNext(w);
  assert.equal(b.act, "jig");
  run(w, 0.6);
  assert.equal(b.pos[1], 0);
});

test("signs: listen while he sings, sing it back, then the next pad, then kick, then grab", () => {
  const w = start(1);
  const b = until(w, "sing");
  step(w, input());
  assert.equal(w.state.hint, "listen");
  until(w, "listen");
  step(w, input());
  assert.equal(w.state.hint, "back");
  run(w, 4, stroll(w));
  assert.equal(w.state.hint, next(w).id);
  assert.deepEqual(w.state.hintAt, next(w).pos);
  answer(w);
  until(w, "woozy");
  step(w, input());
  assert.equal(w.state.hint, "kick");
  b.x.left = 1;
  kick(w);
  until(w, "dizzy", 5);
  run(w, 2.3);
  assert.equal(w.state.hint, "grab");
});

test("the partner shows it after tries in vain, but the last word is for the player, and nobody who hammers gets help", () => {
  const w = start(1);
  const b = boss(w);
  let taught = 0;
  run(w, 90, () => {
    active(w).mind.safe = 1;
    taught ||= b.x.teach;
    return stroll(w)();
  }, () => b.x.teach === 1 && b.x.done === b.x.n - 1);
  assert.ok(taught);
  assert.equal(b.x.done, 1);
  run(w, 3, stroll(w));
  assert.notEqual(b.act, "jig", "she never does it alone");
  sayNext(w);
  assert.equal(b.act, "jig");

  const loud = start(1);
  run(loud, 110, (t) => {
    active(loud).mind.safe = 1;
    return stroll(loud, { action: t % 0.3 < 0.1 })();
  });
  assert.equal(boss(loud).x.teach, 0);
});

test("while there is a song no friend stands on a pad for long", () => {
  const w = start(2, { pals: 42 });
  const b = until(w, "listen");
  let on = 0;
  let all = 0;
  run(w, 8, () => {
    for (const u of units(w)) if (u.side === "hero" && u.id !== active(w).id && u.act !== "squashed") {
      all++;
      if (b.parts!.some((p) => Math.hypot(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]) < PAD_R * 0.6)) on++;
    }
    return input();
  });
  assert.ok(on / all < 0.05, `${on} of ${all}`);
});

test("his power as a hero: a road of notes takes up to four along and drops them dizzy", () => {
  const w = stage(0, 8, { team: ["lacabaca", "lamine"] } as object);
  if (active(w).kind !== "lacabaca") step(w, input({ swap: true }));
  run(w, 1.2);
  const h = put(active(w), 0, 8);
  h.heading = 0;
  const five = [0, 1, 2, 3, 4].map((i) => crook(w, i === 1 ? "shield" : "sneak", (i % 2) * 0.6 - 0.3, 5 - i * 0.8));
  run(w, 0.3, (t) => ({ action: t < 0.1 }));
  assert.ok(five.some((c) => c.act === "carried"));
  run(w, 1.2);
  assert.equal(five.filter((c) => c.act === "dizzy").length, 4);
});

test("his road also rolls out when he touches a wall, and takes a whole group", () => {
  const w = stage(0, 8, { world: "songland", team: ["lacabaca", "lamine"] } as object);
  if (active(w).kind !== "lacabaca") step(w, input({ swap: true }));
  run(w, 1.2);
  // As near to the wall of chimes as he can stand.
  const wall = w.spec.solids.find((s) => s.id === "chime-1")!;
  const h = put(active(w), wall.pos[0], wall.pos[2] + 1.45);
  h.heading = Math.PI / 2;
  const three = [-0.4, 0.2, 0.8].map((side, i) => crook(w, "sneak", h.pos[0] + 3 + i * 0.7, h.pos[2] + side));
  // One step, so that somebody is marked: without a marked one the button kicks.
  step(w, input());
  run(w, 1.4, (t) => ({ action: t < 0.1 }));
  assert.equal(three.filter((c) => c.act === "dizzy").length, 3);
});

test("beginners and average players win, and nobody wins without a thought", () => {
  for (const [who, least, most] of [["beginner", 40, 40], ["average", 40, 40], ["slow", 38, 40], ["masher", 0, 0], ["tapper", 0, 0], ["circler", 0, 0], ["none", 0, 0], ["holder", 0, 0]] as const) {
    let won = 0;
    // tests/balance.ts measures more of the others, they take long to lose.
    for (let seed = 1; seed <= (least ? 40 : 10); seed++) if (play(setup({ world: "songland", seed, pals: 42, from: { wave: 3, bossStage: 1 } }), who, who === "slow" ? 900 : 300).end === "won") won++;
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
