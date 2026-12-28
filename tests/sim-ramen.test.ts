import assert from "node:assert/strict";
import { test } from "node:test";
import { FOODS, type Food } from "../src/sim/bosses/ramen/food.ts";
import { covers } from "../src/sim/danger.ts";
import { pushOut } from "../src/sim/ground.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { COOK, noodlebar } from "../src/sim/levels/noodlebar.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { POT } from "../src/worlds/noodlebar.ts";
import { active, crook, input, put, run, setup, stage, units } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "noodlebar", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const boss = (w: World) => w.state.boss!;
const parts = (w: World) => boss(w).parts as Food[];
const until = (w: World, act: string, most = 40) => {
  run(w, most, () => {
    active(w).mind.safe = 1;
    return input();
  }, () => boss(w).act === act);
  assert.equal(boss(w).act, act);
  return boss(w);
};
const asked = (w: World, i: number) => ((boss(w).x.want & ~boss(w).x.got) >> i & 1) === 1;
const find = (w: World, right: boolean) => parts(w).findIndex((p, i) => p.act === "rest" && asked(w, i) === right);
/** Behind the thing, with the bowl at his back, so that the ball can only hit this one. */
function kickAt(w: World, i: number): void {
  const b = boss(w);
  const p = parts(w)[i];
  const x = p.pos[0] - b.pos[0];
  const z = p.pos[2] - b.pos[2];
  const d = Math.hypot(x, z);
  const h = put(active(w), p.pos[0] + (x / d) * 3, p.pos[2] + (z / d) * 3);
  h.heading = Math.atan2(-x, z);
  h.mind.safe = 1;
  const from = b.act;
  // His thumb points at it, so it is the one that is meant.
  run(w, 3, (t) => ({ move: t < 0.1 ? [Math.sin(h.heading), Math.cos(h.heading)] : [0, 0], action: t % 1 > 0.05 && t % 1 < 0.15 }), () => b.act !== from);
}
/** One order, all of it. */
function serve(w: World): void {
  const b = until(w, "ask");
  while (b.act === "ask") {
    kickAt(w, find(w, true));
    assert.equal(b.act, "gulp");
    run(w, 3, {}, () => b.act !== "gulp" && b.act !== "mix");
  }
}

test("the waves: few enough at once, and only the right thing brings the noodles", () => {
  for (const waves of [noodlebar[0].waves, noodlebar[0].gentle!]) assert.ok(waves.every((v) => v.length <= 8));
  assert.ok(noodlebar[0].waves.flat().length >= 16);
  for (const right of [true, false]) {
    const w = stage(0, 9, { world: "noodlebar" });
    run(w, 2);
    const { x } = w.state.idea!;
    const i = right ? x.want : (x.want + 2) % 4;
    const p = w.state.idea!.parts[i];
    const c = crook(w, "sneak", POT[0], POT[2] - 5);
    const dx = p.pos[0] - POT[0];
    const dz = p.pos[2] - POT[2];
    const d = Math.hypot(dx, dz);
    put(active(w), p.pos[0] + (dx / d) * 2.5, p.pos[2] + (dz / d) * 2.5).heading = Math.atan2(-dx, dz);
    const log = run(w, 2.2, (t) => ({ action: t < 0.1 }));
    const said = log.all.flatMap((e) => (e.e.type === "boss" ? [e.e.what] : []));
    assert.equal(said.includes("noodles"), right, said.join());
    if (right) {
      assert.equal(c.act, "dizzy");
      assert.ok(c.dur > COOK.longer);
    }
  }
});

test("a bad guy runs off with a thing on his head, and it hops back when he is caught", () => {
  const w = createWorld(setup({ world: "noodlebar", from: { wave: 2 } }));
  run(w, 30, {}, () => w.state.phase === "wave");
  run(w, 1);
  const { x, parts: all } = w.state.idea!;
  const i = all.findIndex((p) => p.act === "rest");
  const c = crook(w, "sneak", all[i].pos[0], all[i].pos[2]);
  run(w, 0.1);
  assert.deepEqual([all[i].act, x[`by${i}`]], ["held", c.id]);
  c.act = "dizzy";
  c.dur = 9;
  c.t = 0;
  run(w, 1);
  assert.equal(all[i].act, "rest");
});

test("the show is harmless, shows the trick once, and leaves nothing behind", () => {
  const w = createWorld(setup({ world: "noodlebar", pals: 42, from: { wave: 3, bossStage: 1 } }));
  let yum = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    for (const e of w.state.events) {
      assert.notEqual(e.type, "squashed");
      if (e.type === "boss" && e.what === "yum") yum++;
    }
  }
  assert.equal(yum, 1);
  assert.deepEqual([boss(w).x.demo, boss(w).x.got, boss(w).x.want], [0, 0, 0]);
  assert.ok(parts(w).every((p) => p.act === "none"));
});

test("three stages: one thing, two, three, and then he tips, is lifted and the level is won", () => {
  const w = start(1);
  const b = boss(w);
  const wants: number[] = [];
  while (b.x.left > 0) {
    until(w, "ask");
    const n = FOODS.filter((_, i) => asked(w, i)).length;
    assert.equal(n, b.stage);
    assert.ok(!asked(w, 4), "never the boot");
    wants.push(b.x.want);
    serve(w);
  }
  assert.ok(wants.every((v, i) => !i || v !== wants[i - 1] || i > 2), "not the same single thing twice");
  until(w, "dizzy", 5);
  put(active(w), b.pos[0], b.pos[2] + 1.6);
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  run(w, 6, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("a wrong thing: the first time he burps it out, the second time he slops it at somebody, and an order is lost", () => {
  const w = start(1);
  const b = boss(w);
  serve(w);
  assert.equal(b.x.done, 1);
  until(w, "ask");
  const want = b.x.want;
  kickAt(w, find(w, false));
  assert.equal(b.act, "yuck");
  until(w, "ask");
  assert.deepEqual([b.x.want, b.x.done, w.state.hint], [want, 1, FOODS[Math.log2(want)]], "and now a sign says which one");
  kickAt(w, find(w, false));
  const log = run(w, 6, () => ((active(w).mind.safe = 1), {}), () => b.act === "ask");
  assert.ok(log.all.some((e) => e.e.type === "boss" && e.e.what === "slosh"));
  assert.deepEqual([b.x.want, b.x.done], [want, 0]);
  kickAt(w, find(w, true));
  assert.equal(b.act, "gulp");
});

test("a ball gets the thing that is marked, also when it brushes past another one, and a bomb counts as a kick", () => {
  const w = start(2);
  const b = until(w, "ask");
  const i = find(w, true);
  const p = parts(w)[i];
  if (active(w).kind !== "sprinkle") step(w, input({ swap: true }));
  run(w, 1.2, () => ((active(w).mind.safe = 1), {}));
  const x = p.pos[0] - b.pos[0];
  const z = p.pos[2] - b.pos[2];
  const d = Math.hypot(x, z);
  put(active(w), p.pos[0] + (x / d) * 3.5, p.pos[2] + (z / d) * 3.5).heading = Math.atan2(-x, z);
  run(w, 0.1);
  assert.equal(w.state.target, -2 - i);
  run(w, 2, (t) => ({ action: t < 0.1 }), () => b.act !== "ask");
  assert.equal(b.act, "gulp");
  assert.equal(b.x.last, i);
});

test("no two things lie so close that a thumb cannot tell them apart, and none in a wall", () => {
  for (const s of [1, 2, 3] as const) for (let seed = 1; seed < 7; seed++) {
    const w = start(s, { seed });
    until(w, "ask");
    const all = parts(w).filter((p) => p.act === "rest");
    assert.equal(all.length, s === 3 ? 5 : 4);
    for (const p of all) {
      for (const q of all) assert.ok(p === q || Math.hypot(p.pos[0] - q.pos[0], p.pos[2] - q.pos[2]) > 4);
      const free: [number, number, number] = [...p.pos];
      pushOut(w.ground, free, 0.6);
      assert.ok(Math.hypot(free[0] - p.pos[0], free[2] - p.pos[2]) < 0.01, `${p.id} in a wall`);
    }
  }
});

test("a slosh is shown long before, and hits whoever stays in the line", () => {
  for (const safe of [false, true]) {
    const w = start(1, { pals: 0 });
    const a = put(active(w), 0, 6);
    const b = until(w, "slosh");
    a.mind.safe = 0;
    const m = w.state.warnings[0];
    assert.ok(m.dur >= 1.2);
    const log = run(w, 4, () => {
      a.mind.safe = 0;
      const d = w.state.warnings[0];
      if (d && d.dur - d.t < 0.3) {
        const h = b.x.aimh;
        const side = safe ? 3 : 0;
        put(a, b.pos[0] + Math.sin(h) * 5 + Math.cos(h) * side, b.pos[2] - Math.cos(h) * 5 + Math.sin(h) * side);
        assert.equal(covers(d, a.pos[0], a.pos[2]), !safe);
      }
      return {};
    }, () => b.act !== "slosh");
    assert.equal(log.all.some((e) => e.e.type === "squashed" && e.e.unit === a.id), !safe);
  }
});

test("signs: the first thing is named, later only what it takes, and after a while its name again", () => {
  const w = start(1);
  const still = () => {
    active(w).mind.safe = 1;
    return { move: [Math.sin(w.state.phaseT * 3) * 0.3, 0] as [number, number] };
  };
  const b = until(w, "ask");
  run(w, 0.2, still);
  assert.equal(w.state.hint, FOODS[Math.log2(b.x.want)]);
  serve(w);
  until(w, "ask");
  run(w, 0.2, still);
  assert.equal(w.state.hint, "this");
  run(w, 9, still, () => w.state.hint !== "this");
  assert.equal(w.state.hint, FOODS[Math.log2(b.x.want)]);
  const two = start(2);
  until(two, "ask");
  run(two, 0.2, () => ((active(two).mind.safe = 1), {}));
  assert.equal(two.state.hint, "these");
});

test("whoever hammers the button gets no help: he laughs, and the things change places", () => {
  const w = start(1);
  let laughs = 0;
  run(w, 100, (t) => {
    const a = active(w);
    a.mind.safe = 1;
    put(a, 0, 13);
    for (const e of w.state.events) if (e.type === "boss" && e.what === "haha") laughs++;
    return { action: t % 0.3 < 0.1 };
  });
  assert.equal(boss(w).x.teach, 0);
  assert.ok(laughs > 0);
});

test("his power as a hero: a noodle winds round up to four and drops them at his feet", () => {
  const w = stage(0, 8, { team: ["ramen", "lamine"] } as object);
  if (active(w).kind !== "ramen") step(w, input({ swap: true }));
  run(w, 1.2);
  const h = put(active(w), 0, 8);
  h.heading = 0;
  const five = [0, 1, 2, 3, 4].map((i) => crook(w, i === 1 ? "shield" : "sneak", (i % 2) * 0.6 - 0.3, 4.5 - i * 0.9));
  run(w, 0.36, (t) => ({ action: t < 0.1 }));
  assert.ok(five.some((c) => c.act === "carried"));
  run(w, 1.2);
  const got = five.filter((c) => c.act === "dizzy");
  assert.equal(got.length, 4);
  for (const c of got) assert.ok(Math.hypot(c.pos[0] - h.pos[0], c.pos[2] - h.pos[2]) < 4);
});

test("beginners and average players win, and nobody wins without a thought", () => {
  for (const [who, least, most] of [["beginner", 40, 40], ["average", 40, 40], ["slow", 38, 40], ["masher", 0, 0], ["tapper", 0, 0], ["circler", 0, 0], ["none", 0, 0], ["holder", 0, 0]] as const) {
    let won = 0;
    // tests/balance.ts measures more of the others, they take long to lose.
    for (let seed = 1; seed <= (least ? 40 : 10); seed++) if (play(setup({ world: "noodlebar", seed, pals: 42, from: { wave: 3, bossStage: 1 } }), who, who === "slow" ? 900 : 300).end === "won") won++;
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
