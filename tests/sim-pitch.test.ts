import assert from "node:assert/strict";
import { test } from "node:test";
import { flip } from "../src/sim/props.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { hyp } from "../src/sim/math.ts";
import type { World } from "../src/sim/world.ts";
import { active, has, input, put, run, setup, units, type Log } from "./help/sim.ts";

/** The fight has begun: he stands in the middle and looks at the hero, who is nine metres before him. All stands lie flat. */
function fight(stage = 1, more = {}): World {
  const w = createWorld(setup({ world: "popup", from: { wave: 3, bossStage: stage }, ...more }));
  while (w.state.phase !== "boss" || w.state.boss!.act !== "drift") step(w, input());
  w.spec.props.forEach((_, i) => w.turnedOn[i] && flip(w, i));
  for (const u of units(w)) if (u.id !== w.state.active) put(u, 17, 12);
  const b = w.state.boss!;
  b.pos[0] = 0;
  b.pos[2] = 0;
  b.heading = Math.PI;
  b.t = 0;
  put(active(w), 0, 9);
  active(w).heading = 0;
  return w;
}
const did = (l: Log, what: string) => l.all.some((x) => x.e.type === "boss" && x.e.what === what);
const tap = (t: number) => ({ action: t < 0.1 });
const take = (t: number) => ({ grab: t < 0.1 });
const boss = (w: World) => w.state.boss!;
/** Waits for the poke and steps aside in time. */
function dodge(w: World): Log {
  const l = run(w, 6, {}, () => boss(w).act === "aim");
  const more = run(w, 4, { move: [-1, 0] }, () => boss(w).act === "tug" || boss(w).act === "wind");
  l.all.push(...more.all);
  return l;
}
/** The hero waits behind the near stand in the west, and he pokes at him until a flag sits in it. */
function hide(w: World): Log {
  if (!w.turnedOn[2]) flip(w, 2);
  put(active(w), -6.5, 6.4);
  Object.assign(boss(w), { act: "drift", t: 0, dur: 1, pos: [-6.5, 0, -5], heading: Math.PI });
  boss(w).x.turn = 0;
  return run(w, 9, {}, () => boss(w).act === "tug");
}
/** Lies there with his mouth open, and the hero stands before him with the ball. */
function lies(w: World): World {
  if (boss(w).stage > 1) hide(w);
  else {
    dodge(w);
    const f = boss(w).parts!.find((p) => p.act === "stuck")!;
    put(active(w), f.pos[0], f.pos[2] + 1);
  }
  run(w, 0.1);
  run(w, 0.3, take);
  run(w, 1.2, {}, () => boss(w).act === "lying" && boss(w).x.mouth > 0.9);
  put(active(w), boss(w).pos[0], boss(w).pos[2] + 7);
  active(w).heading = 0;
  run(w, 0.05);
  return w;
}

test("a poke that misses sticks, Grab pulls the flag out, and he falls down with his mouth open", () => {
  const w = fight();
  assert.ok(did(dodge(w), "poke"));
  const f = boss(w).parts!.find((p) => p.act === "stuck")!;
  assert.ok(f, "a flag sits fast");
  assert.equal(w.state.hint, "pull");
  put(active(w), f.pos[0], f.pos[2] + 1);
  run(w, 0.1);
  assert.equal(w.state.grabs, "grab");
  const l = run(w, 1.4, take);
  assert.ok(did(l, "pull") && did(l, "fall") && did(l, "open"));
  assert.equal(boss(w).act, "lying");
  // The flag flies off by itself, so the hands are free.
  assert.equal(active(w).carries, undefined);
});

test("whoever is poked is squashed, and that flag does not stick", () => {
  const w = fight();
  const l = run(w, 6, {}, () => boss(w).act === "tug");
  assert.ok(l.all.some((x) => x.e.type === "squashed" && x.e.unit === active(w).id));
  assert.equal(boss(w).parts!.filter((p) => p.act === "stuck").length, 1, "only the one that went past him");
});

test("a raised stand catches a poke, and round 3 then folds it down", () => {
  for (const round of [1, 3] as const) {
    const w = fight(1, { round });
    // Behind the near stand in the west, seen from him.
    flip(w, 2);
    put(active(w), -6.5, 6);
    boss(w).pos[0] = -6.5;
    boss(w).pos[2] = -3;
    boss(w).x.turn = 0;
    const l = run(w, 6, {}, () => boss(w).act === "tug");
    assert.ok(did(l, "stick"));
    assert.ok(!l.all.some((x) => x.e.type === "squashed" && x.e.unit === active(w).id), "the stand is a shelter");
    const f = boss(w).parts!.find((p) => p.act === "stuck")!;
    assert.ok(f.pos[2] < 3.6 && f.pos[2] > 2, `the tip sits in the stand, at ${f.pos[2].toFixed(1)}`);
    assert.ok(f.dur > 6, "it sits longer there");
    run(w, 8, {}, () => f.act === "held");
    assert.equal(w.turnedOn[2], round === 1);
  }
});

test("one ball in the mouth in stage 1, two later, and then he can be carried to jail", () => {
  for (const stage of [1, 2]) {
    const w = lies(fight(stage));
    assert.equal(boss(w).act, "lying", `stage ${stage}`);
    assert.equal(w.state.target, -1);
    assert.ok(did(run(w, 0.8, tap), "gulp"));
    if (stage === 2) {
      assert.notEqual(boss(w).act, "dizzy");
      run(w, 3, {}, () => w.state.ball.state === "ready" && boss(w).act === "lying");
      assert.ok(did(run(w, 0.9, tap), "gulp"));
    }
    assert.equal(boss(w).act, "dizzy");
    put(active(w), boss(w).pos[0], boss(w).pos[2] + 1.5);
    run(w, 0.4);
    run(w, 0.6, take);
    assert.equal(active(w).carries, -1);
  }
});

test("he shoots a big ball from stage 2 on, and a kick sends it back into his mouth", () => {
  const w = fight(2);
  boss(w).x.turn = 1;
  run(w, 8, {}, () => boss(w).act === "wind");
  run(w, 4, { move: [-1, 0] }, () => boss(w).parts![4].act === "lies");
  const g = boss(w).parts![4];
  assert.equal(g.act, "lies", `${boss(w).act} ${boss(w).parts!.map((p) => p.act)}`);
  // From the side of the middle, because a bench stands on the other side.
  put(active(w), g.pos[0], g.pos[2] - 4);
  active(w).heading = Math.PI;
  run(w, 0.05);
  assert.equal(w.state.target, -6);
  const l = run(w, 2.5, tap);
  assert.ok(did(l, "back") && did(l, "gulp"));
  assert.equal(boss(w).x.gulps, 1);
});

test("a kick at the shut mouth clangs, and in stage 3 he swallows the ball and gives it back late", () => {
  for (const stage of [1, 3]) {
    const w = fight(stage);
    const l = run(w, 0.9, tap);
    assert.ok(did(l, stage === 3 ? "burp" : "clang"), `stage ${stage}`);
    assert.ok(!did(l, "gulp"));
    const back = run(w, 5, {}, () => w.state.ball.state === "ready");
    const t = back.all.find((x) => x.e.type === "ballBack")!.t;
    assert.ok(stage === 3 ? t > 2 : t < 2, `${t.toFixed(1)} s`);
  }
});

test("Grab beside a tab folds a stand up or down, and only then it is a wall", () => {
  const w = fight();
  const tab = w.spec.props[2];
  put(active(w), tab.pos[0], tab.pos[2] + 0.5);
  boss(w).act = "tug";
  boss(w).dur = 9;
  boss(w).t = 0;
  active(w).heading = Math.PI;
  run(w, 0.05);
  assert.equal(w.state.grabProp, tab.id);
  assert.equal(w.state.grabs, "grab");
  assert.ok(has(run(w, 0.4, take), "propOn"));
  assert.ok(!w.ground.blocks.find((b) => b.prop === 2)!.off);
  run(w, 0.4);
  assert.equal(w.state.props[2].on, 1);
  assert.ok(has(run(w, 0.4, take), "propOff"));
  assert.ok(w.ground.blocks.find((b) => b.prop === 2)!.off);
});

test("after the jail he unfolds before the hero, not between him and the camera", () => {
  const w = lies(fight(1));
  run(w, 1, tap);
  assert.equal(boss(w).act, "dizzy");
  w.boss!.jailed(w, -1);
  put(active(w), 0, -8);
  run(w, 3, {}, () => boss(w).act === "drift");
  const b = boss(w);
  const a = active(w);
  assert.equal(b.stage, 2);
  assert.ok(hyp(b.pos[0] - a.pos[0], b.pos[2] - a.pos[2]) > 5);
});

/** A wave in the paper stadium: the hero stands at the tab of the near stand in the west, and one crook where the test wants him. */
function atTab(up: boolean, x: number, z: number): { w: World; crook: number } {
  const w = createWorld(setup({ world: "popup" }));
  while (w.state.phase !== "wave") step(w, input());
  if (w.turnedOn[2] !== up) flip(w, 2);
  const crooks = units(w).filter((u) => u.side === "crook");
  for (const u of units(w)) if (u.id !== w.state.active) put(u, 17, 12);
  put(crooks[0], x, z);
  put(active(w), -6.5, 6.6);
  active(w).heading = Math.PI;
  step(w, input());
  return { w, crook: crooks[0].id };
}

test("a pull at a tab makes whoever is behind the stand dizzy, whether it falls or pops up, and nobody else", () => {
  for (const up of [true, false]) {
    const { w, crook } = atTab(up, -6.5, 1.5);
    assert.equal(w.state.grabs, "grab");
    assert.equal(w.state.grabProp, "stand-3");
    run(w, 0.1, take);
    assert.equal(w.byId.get(crook)!.act, "dizzy", up ? "it falls on him" : "it pops up under him");
    const far = atTab(up, -13, 1.5);
    run(far.w, 0.1, take);
    assert.notEqual(far.w.byId.get(far.crook)!.act, "dizzy");
  }
});

test("after two pulls in vain the grab button lets go of the tab, until the hero goes away and comes back", () => {
  const { w } = atTab(false, 17, -12);
  for (let i = 0; i < 2; i++) {
    assert.equal(w.state.grabs, "grab");
    run(w, 0.5, take);
  }
  assert.equal(w.state.grabs, "none");
  assert.equal(w.state.button, "kick", "the attack button never changes");
  put(active(w), -6.5, 11);
  run(w, 0.05);
  put(active(w), -6.5, 6.6);
  run(w, 0.05);
  assert.equal(w.state.grabs, "grab");
});

test("a dizzy crook beside a tab is lifted, and the tab waits", () => {
  const { w, crook } = atTab(false, 17, -12);
  const c = w.byId.get(crook)!;
  put(c, -6.5, 9);
  Object.assign(c, { act: "dizzy", t: 0, dur: 9 });
  run(w, 0.05);
  assert.equal(w.state.grabTarget, crook);
  assert.equal(w.state.grabProp, null);
  assert.ok(!has(run(w, 0.6, take), "propOn"));
  assert.equal(active(w).carries, crook);
});

test("the tab of a stand that caught a flag brings him down, in every round", () => {
  for (const round of [1, 3] as const) {
    const w = fight(3, { round });
    flip(w, 2);
    put(active(w), -6.5, 6.6);
    boss(w).pos[0] = -6.5;
    boss(w).pos[2] = -3;
    run(w, 6, {}, () => boss(w).act === "tug");
    assert.equal(w.state.hint, "tab");
    const l = run(w, 1.4, take);
    assert.ok(did(l, "pull") && did(l, "open"), `round ${round}`);
    assert.equal(boss(w).act, "lying");
    assert.equal(w.turnedOn[2], false);
  }
});

test("he comes to a stand while a hero waits at its tab, and falls for it once in a stage", () => {
  const w = fight();
  boss(w).dur = 60;
  put(active(w), -6.5, 6.6);
  run(w, 5);
  assert.ok(w.state.grabProp, "the tab is there to pull");
  assert.ok(did(run(w, 1, take), "pull"));
  assert.equal(boss(w).act, "lying");
  assert.equal(w.boss!.tab!(w, 2, false), false);
  boss(w).act = "drift";
  assert.equal(w.boss!.tab!(w, 2, false), false, "he is wise to it now");
});

test("the very last time he shuts the mouth on the second ball and gets up, but not for whoever was caught or has lost", () => {
  for (const [more, need] of [[{ round: 1 }, 3], [{ round: 1, losses: 1 }, 2], [{ round: 3 }, 3], [{ round: 3, losses: 1 }, 2]] as const) {
    const w = fight(3, more);
    assert.equal(boss(w).x.need, need, JSON.stringify(more));
  }
  const w = lies(fight(3));
  assert.equal(boss(w).act, "lying");
  assert.ok(did(run(w, 0.8, tap), "gulp"));
  run(w, 3, {}, () => w.state.ball.state === "ready" && boss(w).act === "lying");
  const l = run(w, 0.9, tap, () => boss(w).act === "getup");
  assert.ok(did(l, "gulp") && did(l, "getup"));
  run(w, 2, {}, () => boss(w).act === "drift");
  assert.equal(boss(w).act, "drift");
  assert.equal(boss(w).x.gulps, 2);
  // Pokes again, from the middle, and not the big ball.
  put(active(w), 0, 9).heading = 0;
  Object.assign(boss(w).x, { turn: 0 });
  Object.assign(boss(w), { pos: [0, 0, 0], heading: Math.PI });
  lies(w);
  assert.ok(did(run(w, 0.9, tap, () => boss(w).act === "dizzy"), "full"));
});

test("his mouth is open and a bomb hero is played: the sign stays, however often it was learned. A kicker who knows it sees none", () => {
  const w = lies(fight(3));
  const kicker = active(w), p = units(w).find((u) => u.kind === "sprinkle")!;
  for (const h of Object.values(w.hints)) h.done = 9;
  boss(w).dur = 99;
  run(w, 0.05);
  assert.equal(w.state.hint, null, "learned");
  w.state.active = p.id;
  w.state.partner = kicker.id;
  put(p, kicker.pos[0], kicker.pos[2]);
  run(w, 0.05);
  assert.equal(w.state.hint, "mouth");
  assert.equal(w.state.button, "bomb");
});

/** 75 s in stage 3 with every sign learned. The pokes, and the seconds at which a sign for his flag or a tab shows. */
function learned(press: boolean): { l: Log; pokes: number; signs: number[] } {
  const w = fight(3);
  for (const h of Object.values(w.hints)) h.done = 9;
  const signs: number[] = [];
  let pokes = 0;
  const l = run(w, 75, (t) => {
    for (const u of units(w)) if (u.side === "hero") u.mind.safe = 9;
    if (w.state.events.some((e) => e.type === "boss" && e.what === "poke")) pokes++;
    if (w.state.hint === "pull" || w.state.hint === "tab") signs.push(t);
    return { action: press && t % 0.5 < 0.1 };
  });
  return { l, pokes, signs };
}
test("whoever feeds his shut mouth on and on: he pokes all the same", () => {
  const { l, pokes } = learned(true);
  assert.ok(did(l, "burp") && pokes >= 3, `${pokes} pokes`);
});
test("a learned sign comes back after 40 s without getting on", () => {
  const { signs } = learned(false);
  assert.ok(signs.length > 0 && signs[0] >= 40, `first sign at ${signs[0]} s`);
});

test("from stage 2 on a flag slips out of the ground, and only a stand with the hero behind it holds one", () => {
  for (const stage of [2, 3]) {
    const w = fight(stage);
    run(w, 0.05);
    assert.equal(w.state.hint, "tab", "all stands lie flat: one has to come up first");
    dodge(w);
    const f = boss(w).parts!.find((p) => p.act === "stuck");
    if (f) {
      put(active(w), f.pos[0], f.pos[2] + 1);
      run(w, 0.1);
      assert.equal(w.state.grabTarget, null, "nothing to pull");
      run(w, 1);
      assert.notEqual(f.act, "stuck");
    }
    flip(w, 2);
    put(active(w), -6.5, 9.5);
    Object.assign(boss(w), { act: "drift", t: 0, dur: 9 });
    run(w, 0.05);
    assert.equal(w.state.hint, "cover");
    assert.deepEqual(w.state.hintAt, w.spec.props[2].pos);
    const l = hide(w);
    assert.ok(!l.all.some((x) => x.e.type === "squashed" && x.e.unit === active(w).id), "it is a shelter");
    run(w, 0.05);
    assert.equal(w.state.hint, "tab");
    const falls = new Set<string | null>();
    assert.ok(did(run(w, 1, (t) => (boss(w).act === "fall" && falls.add(w.state.hint), take(t))), "pull"));
    assert.deepEqual([...falls], [null], "he falls: no sign asks for the stand again");
    assert.equal(boss(w).act, "lying");
  }
});

test("a stand that gives shelter does not fold for a pull in vain", () => {
  const w = fight(2);
  put(active(w), -6.5, 6.4);
  boss(w).dur = 9;
  run(w, 0.2);
  run(w, 0.5, take);
  assert.equal(w.turnedOn[2], true, "it came up");
  run(w, 0.6);
  run(w, 0.5, take);
  assert.equal(w.turnedOn[2], true, "and stays up");
});

test("one big ball in the mouth is enough for a stage, then he only pokes", () => {
  const w = fight(2);
  boss(w).x.big = 1;
  for (let i = 0; i < 3; i++) {
    Object.assign(boss(w), { act: "drift", t: 0, dur: 0.1 });
    for (const u of units(w)) if (u.side === "hero") u.mind.safe = 9;
    assert.ok(!did(run(w, 8, {}, () => boss(w).act === "tug"), "shoot"));
  }
});

test("whoever hides is not hit from the side: he comes round to the other side of the stand, and his flag goes into it", () => {
  for (const [x, z] of [[4, 6], [-16, 6], [-6.5, 14], [0, 0]]) for (const stage of [2, 3]) {
    const w = fight(stage);
    flip(w, 2);
    put(active(w), -6.5, 6.4);
    Object.assign(boss(w), { act: "drift", t: 0, dur: 1, pos: [x, 0, z] });
    Object.assign(boss(w).x, { turn: 0, big: 1 });
    let held = 0;
    const l = run(w, 40, () => ((held += boss(w).parts!.some((f) => f.act === "stuck" && f.dur > 6) ? 1 : 0), {}));
    assert.ok(!l.all.some((e) => e.e.type === "squashed" && e.e.unit === active(w).id), `stage ${stage}, from ${x}, ${z}: hit behind the stand`);
    assert.ok(held > 60, `stage ${stage}, from ${x}, ${z}: no flag sat fast`);
  }
});

test("from stage 2 on, after a hit two pokes come down on both sides of him, and the third means him again", () => {
  const w = fight(3), me = active(w).id, hits: number[] = [];
  boss(w).x.big = 1;
  let pokes = 0;
  run(w, 60, () => {
    for (const e of w.state.events) {
      if (e.type === "boss" && e.what === "poke") pokes++;
      if (e.type === "squashed" && e.unit === me) hits.push(pokes);
    }
    // He only stands there.
    active(w).hearts = 2;
    return {};
  });
  assert.ok(hits.length >= 2, `${hits}`);
  hits.slice(1).forEach((n, i) => assert.equal(n - hits[i], 3, `${hits}`));
});

test("from stage 2 on one flag of each pair means the played hero, and all four take part", () => {
  const w = fight(2), seen = new Set<string>();
  boss(w).x.big = 1;
  run(w, 45, () => {
    for (const u of units(w)) if (u.side === "hero") u.mind.safe = 9;
    const now = boss(w).parts!.filter((f) => f.act === "aim").map((f) => f.id);
    assert.ok(now.length <= 2);
    now.forEach((id) => seen.add(id));
    if (boss(w).act === "aim" && now.length === 2) assert.ok(boss(w).parts!.some((f) => f.act === "aim" && Math.abs((f as never as { aside: number }).aside) < 1), "one means him");
    return {};
  });
  assert.deepEqual([...seen].sort(), ["flag1", "flag2", "flag3", "flag4"]);
});

test("at every stand, on every side of its tab, one of his flags comes to sit in it: also at the edge of the page and when he comes from behind the hero", () => {
  for (let i = 0; i < 4; i++) for (let k = 0; k < 8; k++) for (const [x, z] of [[0, 0], [-12, -6]]) {
    const w = fight(3);
    if (!w.turnedOn[i]) flip(w, i);
    const tab = w.spec.props[i].pos;
    put(active(w), tab[0] + Math.sin((k * Math.PI) / 4) * 1.2, tab[2] + Math.cos((k * Math.PI) / 4) * 1.2);
    Object.assign(boss(w), { act: "drift", t: 0, dur: 1, pos: [x, 0, z] });
    Object.assign(boss(w).x, { turn: 0, big: 1 });
    const sits = () => boss(w).parts!.some((f) => f.act === "stuck" && f.dur > 6);
    run(w, 25, () => { for (const u of units(w)) if (u.side === "crook") put(u, 18, 0); return {}; }, sits);
    assert.ok(sits(), `stand ${i + 1}, side ${k}, from ${x}, ${z}`);
  }
});
