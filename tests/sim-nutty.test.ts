import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { nutty as acorns } from "../src/sim/powers/nutty.ts";
import { active, flatDist, partnerOf, type World } from "../src/sim/world.ts";
import { nutty as signs } from "../src/ui/bosses/nutty.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "treehouse", pals: 5 } as const;
const boss = (w: World) => w.state.boss!;
const event = (w: World, what: string) => w.state.events.some((e) => e.type === "boss" && e.what === what);
const cards = (w: World) => boss(w).parts!.slice(0, 2 * boss(w).x.need);
const paired = (w: World, n: number) => cards(w).findIndex((p, i, all) => i !== n && p.id === all[n].id);

function start(bossStage: 1 | 2 | 3, losses = 0, seed = 7): World {
  const w = createWorld(setup({ ...LEVEL, losses, seed, from: { wave: 3, bossStage } }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3): Partial<Input> {
  const u = active(w), x = p[0] - u.pos[0], z = p[2] - u.pos[2], d = Math.hypot(x, z);
  if (d < 0.22) return {};
  const speed = Math.min(1, d / 0.79);
  return { move: [x * speed / d, -z * speed / d] };
}

function open(w: World, i: number, walk = false): void {
  const p = cards(w)[i], goal: V3 = [p.pos[0], 0, p.pos[2] + 1.05];
  if (walk) {
    run(w, 9, () => toward(w, goal), () => flatDist(active(w).pos, goal) <= 0.3);
    assert.ok(flatDist(active(w).pos, goal) <= 0.32);
  } else put(active(w), goal[0], goal[2]);
  step(w, input());
  assert.equal(w.state.grabs, "grab");
  step(w, input({ grab: true }));
  assert.ok(event(w, "open"));
}

function match(w: World, a: number): void {
  const n = boss(w).x.matched;
  open(w, a);
  open(w, paired(w, a));
  assert.equal(boss(w).x.matched, n + 1);
  assert.equal(boss(w).act, "match");
  run(w, 0.81);
}

function nextMatch(w: World): void {
  const i = cards(w).findIndex((p) => p.act === "shut");
  assert.ok(i >= 0);
  match(w, i);
}

test("the partner opens a matching pair in the intro without giving player credit", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  for (let i = 0; i < 710 && w.state.phase !== "boss"; i++) {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) {
      assert.equal(w.state.boss.x.actor, partnerOf(w)?.id);
      assert.equal(w.state.boss.x.matched, 0);
      for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
    }
  }
  assert.equal(w.state.phase, "boss");
  assert.ok(seen.has("open") && seen.has("match"));
  assert.ok(cards(w).every((p) => p.act === "shut"));
});

test("each stage deals exactly two of each silhouette and hides them all", () => {
  for (const n of [1, 2, 3] as const) {
    const w = start(n), b = boss(w), draws = cards(w);
    assert.equal(b.x.need, n + 1);
    assert.equal(draws.length, (n + 1) * 2);
    assert.ok(draws.every((p) => p.act === "shut"));
    for (const i of Array.from({ length: n + 1 }, (_, j) => j)) assert.equal(draws.filter((p) => p.id === `nut${i}`).length, 2);
    assert.equal(b.parts!.length, 9);
  }
});

test("a remote press does not open a nut, and holding does not open a second nut", () => {
  const w = start(1), b = boss(w);
  run(w, 2, (t) => ({ grab: t % 0.35 < 0.13, action: true }));
  assert.equal(b.x.first, -1);
  assert.equal(w.state.grabs, "none");
  open(w, 0, true);
  const other = cards(w)[1].pos;
  put(active(w), other[0], other[2] + 1.05);
  run(w, 0.72, { grab: true });
  assert.equal(b.x.first, 0);
  assert.equal(b.x.second, -1);
  assert.equal(cards(w)[1].act, "shut");
});

test("an ordinary clue points at the revealed silhouette and never its hidden pair", () => {
  const w = start(2), b = boss(w);
  open(w, 0);
  const a = cards(w)[0], hidden = cards(w)[paired(w, 0)];
  assert.equal(a.act, "open");
  assert.equal(hidden.act, "shut");
  assert.equal(b.x.peekTo, -1);
  assert.equal(w.state.hint, "nutty-match");
  assert.equal(w.state.hintAt, null);
  assert.deepEqual(b.parts![8].pos, a.pos);
  assert.notDeepEqual(b.parts![8].pos, hidden.pos);
});

test("a mismatch shows both pictures, then shuts only those two and keeps the earned pair", () => {
  const w = start(2), b = boss(w), earned = [0, paired(w, 0)];
  match(w, 0);
  const next = cards(w).findIndex((p) => p.act === "shut");
  const wrong = cards(w).findIndex((p) => p.act === "shut" && p.id !== cards(w)[next].id);
  open(w, next);
  open(w, wrong);
  assert.equal(b.act, "miss");
  assert.equal(cards(w)[next].act, "open");
  assert.equal(cards(w)[wrong].act, "open");
  run(w, 0.86);
  assert.equal(cards(w)[wrong].act, "close");
  run(w, 0.32);
  assert.equal(cards(w)[wrong].act, "shut");
  assert.equal(cards(w)[next].act, "shut");
  assert.ok(earned.every((i) => cards(w)[i].act === "match"));
  assert.equal(b.x.matched, 1);
});

test("only after waiting does Nutty physically approach and peek at the right picture", () => {
  const w = start(3), b = boss(w), i = 0, mate = paired(w, i);
  open(w, i);
  run(w, 4.5);
  assert.equal(b.x.peekTo, -1);
  assert.equal(cards(w)[mate].act, "shut");
  run(w, 7, {}, () => event(w, "peek"));
  assert.ok(event(w, "peek"));
  assert.equal(b.x.peekTo, mate);
  assert.equal(cards(w)[mate].act, "peek");
  assert.ok(flatDist(b.pos, cards(w)[mate].pos) <= 1.51);
  assert.ok(Math.abs(b.x.peek) <= 1);
  assert.equal(b.x.matched, 0);
  run(w, 1.42);
  assert.equal(cards(w)[mate].act, "shut");
  assert.equal(cards(w)[i].act, "open");
});

test("the final swap moves two real caps while matched caps stay put", () => {
  const w = start(3), b = boss(w), sizes = cards(w).map((p) => ({ p, at: [...p.pos], id: p.id }));
  match(w, 0);
  assert.equal(b.act, "hide");
  const a = b.x.swapA, c = b.x.swapB;
  assert.notEqual(sizes[a].id, sizes[c].id);
  assert.notEqual(a, c);
  run(w, 0.48);
  assert.notDeepEqual(cards(w)[a].pos, sizes[a].at);
  assert.notDeepEqual(cards(w)[c].pos, sizes[c].at);
  assert.ok(cards(w)[a].pos[1] > 0 && cards(w)[c].pos[1] > 0);
  assert.equal(cards(w)[a].act, "shut");
  run(w, 1.10);
  assert.equal(b.x.swapped, 1);
  assert.equal(b.x.matched, 1);
  assert.deepEqual(cards(w)[a].pos, sizes[c].at);
  assert.deepEqual(cards(w)[c].pos, sizes[a].at);
  assert.equal(cards(w)[a].id, sizes[a].id);
  assert.equal(cards(w)[c].id, sizes[c].id);
  assert.deepEqual(cards(w)[0].pos, sizes[0].at);
  assert.equal(cards(w)[0].act, "match");
});

test("the final matched pairs stay open when Nutty rolls the last pair out from his paws", () => {
  const w = start(3, 1), b = boss(w);
  assert.equal(b.x.pairs, 2);
  match(w, 0);
  run(w, 1.60);
  nextMatch(w);
  nextMatch(w);
  assert.equal(b.x.matched, 3);
  assert.equal(b.act, "stash");
  const a = b.x.swapA, c = b.x.swapB;
  run(w, 1.3, {}, () => event(w, "roll"));
  assert.ok(event(w, "roll"));
  assert.ok(flatDist(cards(w)[a].pos, b.pos) < 1.12);
  assert.ok(flatDist(cards(w)[c].pos, b.pos) < 1.12);
  run(w, 1.24);
  assert.equal(b.x.rolled, 1);
  assert.ok(cards(w).filter((p) => p.act === "match").length === 6);
  assert.ok(cards(w)[a].pos[2] > 5);
  nextMatch(w);
  run(w, 1.38);
  assert.equal(b.x.pairs, 3);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 0.9);
  step(w, input());
  run(w, 0.95, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("a wave ring releases a physical rolling nut when the hero brings a follower", () => {
  const w = stage(0, 12, LEVEL), [ring, nut] = w.state.idea!.parts!;
  const c = crook(w, "sneak", 12, 5.5);
  run(w, 1.24);
  put(c, ring.pos[0], ring.pos[2] + 2.08);
  step(w, input());
  assert.equal(nut.act, "shut");
  put(active(w), ring.pos[0] + 1.16, ring.pos[2]);
  step(w, input());
  assert.equal(nut.act, "roll");
  run(w, 0.43, () => {
    put(c, ring.pos[0], ring.pos[2] + 2.08);
    return {};
  }, () => event(w, "caught"));
  assert.equal(w.state.idea!.x.caught, 1);
});

test("five distinct rolling acorns can trip five distinct crooks", () => {
  const w = stage(0, 7.5, { ...LEVEL, team: ["nutty", "lamine"] });
  const u = active(w), places: V3[] = [[-5.05, 0, 3.55], [-2.48, 0, 2.68], [0, 0, 2.08], [2.53, 0, 2.66], [5.15, 0, 3.61]];
  const people = places.map((p) => crook(w, "sneak", p[0], p[2]));
  const use = { by: u.id, kind: "nutty" as const, hits: 0, shots: 0 };
  acorns.start(w, u, use, people[2]);
  assert.equal(use.shots, 5);
  assert.ok(w.state.powers!.every((p) => p.act === "roll" && p.pos[1] === 0.38 && flatDist(p.pos, u.pos) < 0.03));
  run(w, 0.62, () => {
    for (let i = 0; i < people.length; i++) put(people[i], places[i][0], places[i][2]);
    return {};
  }, () => use.hits === 5);
  assert.equal(use.hits, 5);
  assert.deepEqual(w.state.powers!.map((p) => p.units![0]).sort(), people.map((c) => c.id).sort());
});

test("all Nutty hints have at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
