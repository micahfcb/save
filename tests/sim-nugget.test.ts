import assert from "node:assert/strict";
import { test } from "node:test";
import { CUPS } from "../src/worlds/lunchbox.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { STAGES } from "../src/sim/bosses/nugget.ts";
import { N, SHAPES } from "../src/sim/bosses/nugget-cups.ts";
import { lunchbox } from "../src/sim/levels/lunchbox.ts";
import { active, addUnit, setAct, units, type World } from "../src/sim/world.ts";
import { nugget as signs } from "../src/ui/bosses/nugget.ts";
import { input, put, run, setup } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 = 1, more: object = {}) => {
  const w = createWorld(setup({ world: "lunchbox", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 40) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
const waves = (act = "stuck" as "stuck" | "flee") => {
  const w = createWorld(setup({ world: "lunchbox" }));
  while (w.state.phase !== "wave") step(w, input());
  for (const u of units(w)) if (u.side === "crook") { put(u, 18, 14); u.act = act; u.dur = 99; }
  return w;
};
type Has = { x: Record<string, number>; parts?: { act: string; pos: number[] }[] };
const of = (w: World) => (w.state.boss ?? w.state.idea) as unknown as Has;
/** Lifts crumb i and throws it at cup `to`: the thumb points at it, and Grab is pressed as soon as that cup is meant. */
function feed(w: World, i: number, to = i): void {
  const c = of(w);
  run(w, 3, {}, () => c.parts![i].act === "lies");
  // Nobody else lies near him, so he takes this one.
  put(active(w), c.parts![i].pos[0], c.parts![i].pos[2]).heading = 0;
  if (c.x.held !== i + 1) run(w, 0.5, (t) => ({ grab: t < 0.1 }), () => c.x.held === i + 1);
  assert.equal(c.x.held, i + 1, `holds ${SHAPES[i]}`);
  const q = c.parts![N + to].pos;
  put(active(w), q[0] * 0.6, q[2] + 5.5);
  let meant = 0;
  run(w, 3, () => {
    const u = active(w).pos;
    const l = Math.hypot(q[0] - u[0], q[2] - u[2]);
    if (c.x.aim === to + 1) meant++;
    return { move: [(q[0] - u[0]) / l * 0.3, -(q[2] - u[2]) / l * 0.3], camera: 0, grab: meant > 1 && meant < 8 };
  }, () => c.x.held === 0);
  assert.equal(c.x.held, 0);
}

test("the waves: 18 bad guys, never more than eight at once, and two cups with a crumb for one of them", () => {
  const all = lunchbox[0].waves;
  assert.equal(all.flat().length, 18);
  assert.ok(all.every((v) => v.length <= 8));
  const w = waves();
  run(w, 3, {}, () => of(w).parts!.slice(0, N).some((p) => p.act === "lies"));
  assert.equal(of(w).parts!.slice(N, 2 * N).filter((p) => p.act === "rest").length, 2);
  assert.match(w.state.hint!, /^take-/);
});

test("a fed cup spits peas at bad guys who are far away, and a new crumb of the other shape comes", () => {
  const w = waves("flee");
  const c = of(w);
  feed(w, 0);
  run(w, 2.5);
  assert.ok(units(w).filter((u) => u.act === "dizzy").length >= 2);
  assert.equal(c.x.done, 1);
  run(w, 5, {}, () => c.parts![1].act === "lies");
  assert.equal(c.parts![1].act, "lies");
  // The first one is hungry again.
  assert.equal(c.parts![N].act, "rest");
});

test("the wrong cup spits it out again, near him, and nothing is lost", () => {
  const w = waves();
  const c = of(w);
  feed(w, 0, 1);
  run(w, 3, {}, () => c.parts![0].act === "lies");
  assert.equal(c.parts![0].act, "lies");
  assert.equal(c.x.done, 0);
  assert.ok(Math.hypot(c.parts![0].pos[0] - active(w).pos[0], c.parts![0].pos[2] - active(w).pos[2]) < 5);
});

test("the show: under six seconds, without any danger, one shape finds its cup, and it leaves nothing behind", () => {
  const w = createWorld(setup({ world: "lunchbox", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let long = 0;
  let fits = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") long += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    fits += w.state.events.filter((e) => e.type === "boss" && e.what === "fits").length;
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.ok(["ride", "proud", "tickle", "choo", "peek"].every((a) => seen.has(a)), [...seen].join());
  assert.ok(long < 6, `${long}`);
  assert.equal(fits, 1);
  assert.deepEqual([of(w).x.demo, of(w).x.done, of(w).x.gone], [0, 0, 0]);
});

test("two, three and four shapes; each right one takes crust off him; then one kick, and at last he can be lifted", () => {
  const w = start();
  const b = w.state.boss!;
  STAGES.forEach((list, k) => {
    if (k) until(w, "tickle", 5);
    assert.equal(b.stage, k + 1);
    list.forEach((i, done) => {
      assert.equal(b.x.done, done);
      // His fork may knock it out of his hands once.
      for (let tries = 0; tries < 4 && b.x.done === done; tries++) {
        feed(w, i);
        run(w, 2, {}, () => b.x.done > done);
      }
      assert.equal(b.x.done, done + 1, SHAPES[i]);
    });
    until(w, "bare", 4);
    assert.ok(b.x.gone > 0.95);
    put(active(w), b.pos[0], b.pos[2] + 3).heading = 0;
    run(w, 1.5, (t) => ({ action: t > 0.2 && t < 0.3, camera: 0 }), () => b.act === "pop");
    assert.equal(b.act, "pop");
  });
  until(w, "dizzy", 4);
});

test("a crumb is never lost: when the lesson ends, what the partner holds lies down again", () => {
  const w = start(2);
  until(w, "trot");
  const p = of(w).parts![0];
  p.act = "brought";
  run(w, 0.1);
  assert.equal(p.act, "lies");
  assert.equal(p.pos[1], 0);
});

test("his crust protects him: kicks do nothing before all shapes are in", () => {
  const w = start(2);
  const b = until(w, "trot");
  put(active(w), b.pos[0], b.pos[2] + 3).heading = 0;
  run(w, 4, (t) => ({ action: Math.floor(t * 6) % 2 === 0, camera: 0 }));
  assert.equal(b.stage, 2);
  assert.equal(b.x.done, 0);
});

test("the thumb chooses the cup: each of the four can be meant from the middle, and only that one", () => {
  const w = start(3);
  const c = of(w);
  run(w, 8, {}, () => c.parts!.slice(0, N).every((p) => p.act === "lies"));
  const p = c.parts![0].pos;
  put(active(w), p[0], p[2]);
  run(w, 0.5, (t) => ({ grab: t < 0.1 }), () => c.x.held > 0);
  assert.ok(c.x.held);
  for (let i = 0; i < N; i++) {
    const u = put(active(w), 0, 1.5);
    const q = c.parts![N + i].pos;
    const l = Math.hypot(q[0], q[2] - 1.5);
    run(w, 0.7, { move: [(q[0] - u.pos[0]) / l * 0.2, -(q[2] - 1.5) / l * 0.2], camera: 0 });
    assert.equal(c.x.aim, i + 1, SHAPES[i]);
  }
});

test("the cups stand on their four places, clear of everything solid", () => {
  const w = start(3);
  const slots = of(w).parts!.slice(N, 2 * N).map((p) => p.pos[0]).sort((a, b) => a - b);
  assert.deepEqual(slots, CUPS.map((c) => c[0]));
  for (const c of CUPS) for (const s of w.spec.solids) assert.ok(Math.hypot(c[0] - s.pos[0], c[2] - s.pos[2]) > 4, s.id);
});

test("every sign shows its own shape, and every line has at most four words", () => {
  for (const s of SHAPES) {
    assert.equal(signs.hints[`take-${s}`].arrow, `nugget-${s}`);
    assert.equal(signs.hints[`into-${s}`].arrow, `cup-${s}`);
    assert.equal(signs.hints[`into-${s}`].sign, `into-${s}`);
  }
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4, h.line);
  for (const t of Object.values(signs.tips!).flat()) assert.ok(t.line.split(" ").length <= 4, t.line);
});

test("his power: the ball bounces off a lid and still knocks over the one beside it", () => {
  const w = createWorld(setup({ world: "lunchbox", pals: 3, team: ["nugget", "lamine"] }));
  while (w.state.phase !== "wave") step(w, input());
  for (const u of [...units(w)]) if (u.side === "crook") {
    units(w).splice(units(w).indexOf(u), 1);
    w.byId.delete(u.id);
  }
  units(w).forEach((u, i) => put(u, 15, -2 + i));
  put(active(w), 0, 16).heading = 0;
  const [lid, other] = [[0, 11.5], [15, 6]].map(([x, z]) => addUnit(w, "crook", "shield", x, 0, z));
  setAct(other, "rest", 99);
  setAct(lid, "hunt");
  lid.heading = Math.PI;
  w.state.left = 2;
  // Only when he rolls the second one comes near, so the first press means the lid.
  const first = run(w, 0.05, { action: true });
  put(other, 2.5, 9);
  const l = run(w, 2, (t) => ({ action: t < 0.05 }));
  assert.ok(first.all.concat(l.all).some(({ e }) => e.type === "ballBlocked"), "a clang");
  assert.equal(other.act, "dizzy");
});
