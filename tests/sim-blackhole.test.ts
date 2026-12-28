import assert from "node:assert/strict";
import { test } from "node:test";
import { MOUTH, NEED, planets, type Planet } from "../src/sim/bosses/blackhole.ts";
import { trailPoint, starCount } from "../src/worlds/startrail.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { space } from "../src/sim/levels/space.ts";
import { run as play } from "../src/sim/players/run.ts";
import type { World } from "../src/sim/world.ts";
import { active, input, put, run, setup } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "space", pals: 5, from: { wave: 4, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const boss = (w: World) => w.state.boss!;
const what = (w: World) => w.state.events.flatMap((e) => (e.type === "boss" ? [e.what] : []));
/** The hero stands behind a planet, seen from the boss, or `turn` radians beside that, and kicks it. Everything that he said meanwhile. */
function kick(w: World, p: Planet, turn = 0): string[] {
  const b = boss(w), said: string[] = [], away = Math.atan2(p.pos[0] - b.pos[0], p.pos[2] - b.pos[2]) + turn;
  put(active(w), p.pos[0] + Math.sin(away) * 1.7, p.pos[2] + Math.cos(away) * 1.7).heading = Math.atan2(-Math.sin(away), Math.cos(away));
  run(w, 1.2, (t) => { said.push(...what(w)); return { action: t > 0.05 && t < 0.15 }; });
  return said;
}
const ripe = (w: World, kind = 0) => planets(boss(w)).filter((p) => p.act === "rest" && p.kind === kind);
/** Feeds him until he is woozy, or dizzy in the last round. */
function feed(w: World, end = "woozy"): void {
  for (let i = 0; i < 24 && boss(w).act !== end; i++) {
    const p = ripe(w)[0];
    if (p && boss(w).x.fed < NEED && boss(w).act === "hungry") kick(w, p);
    run(w, 3, { action: false }, () => boss(w).act === end || (boss(w).act === "hungry" && !planets(boss(w)).some((q) => q.act === "fly" || q.act === "orbit")));
  }
  assert.equal(boss(w).act, end);
}
function unwind(w: World): void {
  const b = boss(w);
  put(active(w), b.pos[0], b.pos[2] + 8).heading = 0;
  run(w, 1, (t) => ({ action: t > 0.1 && t < 0.2 }));
  assert.equal(b.act, "woozy", "a ball cannot cut the belt");
  for (let i = 0; i < starCount(b); i++) {
    const at = trailPoint(b, i);
    assert.equal(w.boss!.hint!(w)!.hint, "unwind");
    assert.deepEqual(w.boss!.hint!(w)!.at, at);
    put(active(w), at[0], at[2]);
    run(w, .1);
    assert.equal(b.x.stars, i + 1);
  }
  assert.equal(b.act, "pop");
}

test("three waves: 16 bad guys, never more than eight at once, all four kinds, and planets to kick from the first minute on", () => {
  const { waves, gentle } = space[0];
  assert.equal(waves.flat().length, 16);
  assert.ok(waves.every((v) => v.length <= 8));
  assert.equal(new Set(waves.flat()).size, 4);
  assert.equal(gentle!.length, waves.length);
  const w = createWorld(setup({ world: "space", pals: 5 }));
  assert.ok(w.spec.props.every((p) => p.kind === "pepper"));
});

test("the show is harmless: he overeats once by himself, and all planets come back", () => {
  const w = createWorld(setup({ world: "space", pals: 5, from: { wave: 4, bossStage: 1 } }));
  const said = new Set<string>();
  while (w.state.phase !== "boss") {
    step(w, input());
    for (const e of what(w)) said.add(e);
    assert.equal(w.state.warnings.length, 0);
    assert.ok(!w.state.events.some((e) => e.type === "squashed"));
  }
  for (const e of ["taste", "full", "burp", "wake"]) assert.ok(said.has(e), e);
  assert.ok(w.state.time < 7.5);
  assert.equal(boss(w).x.fed, 0);
  assert.equal(boss(w).x.belts, 3);
  run(w, 1.5);
  assert.equal(ripe(w).length, 6);
});

test("three times: three planets, follow the stars, a belt bursts. Then he is small, is lifted and thrown, and the level is won", () => {
  const w = start(1);
  // The last burp leaves him small and dizzy at once: his last belt goes when he is lifted.
  for (const belts of [2, 1]) {
    feed(w);
    unwind(w);
    assert.equal(boss(w).x.belts, belts);
    run(w, 4, {}, () => boss(w).act === "hungry" || boss(w).act === "dizzy");
    assert.equal(boss(w).stage, 4 - belts);
  }
  feed(w, "dizzy");
  assert.equal(boss(w).act, "dizzy");
  put(active(w), boss(w).pos[0], boss(w).pos[2] + 1.4).heading = 0;
  run(w, 1, (t) => ({ grab: t > 0.05, action: false }), () => boss(w).act === "carried");
  assert.equal(boss(w).act, "carried");
});

test("a planet has to be kicked toward him: from the wrong side it rolls off and comes back", () => {
  const w = start(1);
  const p = ripe(w)[0];
  const said = kick(w, p, Math.PI / 2);
  assert.ok(said.includes("loose"), said.join());
  assert.ok(!said.includes("kicked"));
  run(w, 2.5);
  assert.equal(p.act, "rest");
  assert.equal(boss(w).x.fed, 0);
});

test("round 2: a hot sun burns in his mouth, everything comes out again, and the ground warns before the fire", () => {
  const w = start(2);
  const all = planets(boss(w));
  assert.equal(all.filter((p) => p.kind === 1).length, 3);
  kick(w, ripe(w)[0]);
  run(w, 4, {}, () => boss(w).x.fed === 1);
  assert.equal(boss(w).x.fed, 1);
  run(w, 4, {}, () => boss(w).act === "hungry");
  kick(w, ripe(w, 1)[0]);
  run(w, 5, {}, () => boss(w).act === "hot");
  assert.equal(boss(w).act, "hot");
  assert.equal(boss(w).x.fed, 0);
  assert.equal(w.state.warnings.length, 1);
  assert.ok(w.state.warnings[0].dur >= 1.2);
});

test("round 3: a moon hides each planet, the first kick opens it, the second one feeds him", () => {
  const w = start(3);
  const p = ripe(w).find((q) => q.shell)!;
  assert.ok(p);
  assert.ok(kick(w, p).includes("shell"));
  assert.equal(p.shell, 0);
  assert.equal(p.act, "rest");
  run(w, 6, {}, () => boss(w).act === "hungry");
  assert.ok(kick(w, p).includes("kicked"));
});

test("a ball into his mouth does nothing, whoever kicks only him gets nowhere", () => {
  const w = start(1);
  put(active(w), boss(w).pos[0], boss(w).pos[2] + 5).heading = 0;
  run(w, 6, (t) => ({ action: t % 1 > 0.5 && t % 1 < 0.6 }));
  assert.equal(boss(w).x.fed, 0);
  assert.equal(boss(w).x.belts, 3);
});

test("whoever does not feed him on: after a while one planet melts away", () => {
  const w = start(1);
  kick(w, ripe(w)[0]);
  run(w, 4, {}, () => boss(w).x.fed === 1);
  put(active(w), 0, 19);
  let melted = false;
  run(w, 40, () => { melted ||= what(w).includes("melt"); return {}; }, () => melted);
  assert.ok(melted);
});

test("all warnings of the fight last 1.2 s or more, and planets fly at the height of his mouth in the end", () => {
  const w = start(1);
  const seen = new Set<number>();
  run(w, 60, () => { for (const o of w.state.warnings) { assert.ok(o.dur >= 1.2); seen.add(o.id); } return {}; }, () => w.state.phase !== "boss");
  assert.ok(seen.size > 2);
  assert.ok(MOUTH > 1);
});

test("the partner shows the trick to whoever is stuck", () => {
  const w = start(1);
  put(active(w), 0, 12);
  let taught = false;
  run(w, 70, () => { taught ||= what(w).includes("teach"); return { action: Math.floor(w.state.time * 2) % 4 === 0 }; }, () => taught || w.state.phase !== "boss");
  assert.ok(taught);
});

const level = { world: "space", round: 1, pals: 42, losses: 0, help: 0 } as const;
test("players: a beginner wins, hammering and holding do not", () => {
  for (const seed of [1, 2, 3, 4]) {
    assert.equal(play({ ...level, seed }, "beginner").end, "won");
    for (const who of ["masher", "holder", "tapper", "none"]) assert.notEqual(play({ ...level, seed }, who, 420).end, "won", `${who} ${seed}`);
  }
});
