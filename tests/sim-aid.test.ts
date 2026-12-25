import assert from "node:assert/strict";
import { test } from "node:test";
import type { WorldId } from "../src/contract.ts";
import { AID } from "../src/sim/aid.ts";
import { createWorld, step } from "../src/sim/index.ts";
import type { Tune } from "../src/sim/tuning.ts";
import type { World } from "../src/sim/world.ts";
import { active, input, run, setup, units, type Log } from "./help/sim.ts";

const PALS: Partial<Record<WorldId, number>> = { painting: 3, popup: 33, felt: 42 };
const WORLDS: WorldId[] = ["painting", "popup", "felt"];
const boss = (w: World) => w.state.boss!;
/** Stage 2 has begun, and nobody can be hurt, so that only the help is on trial. */
function fight(world: WorldId, trial: Partial<Tune> = {}, stage = 2): World {
  const w = createWorld(setup({ world, pals: PALS[world], from: { wave: 3, bossStage: stage } }), trial);
  while (w.state.phase !== "boss") step(w, input());
  return w;
}
const safe = (w: World) => { for (const u of units(w)) if (u.side === "hero") u.mind.safe = 9; };
/** Flies to and fro, and does nothing of use. */
const roam = (t: number, w: World) => (safe(w), { move: [Math.sin(t * 0.7), Math.cos(t * 0.9)] as [number, number] });
const lessons = (l: Log) => l.all.filter((x) => x.e.type === "boss" && x.e.what === "teach");

for (const world of WORLDS) {
  test(`${world}: after 40 s in vain the partner shows the trick, and not before`, () => {
    const w = fight(world);
    const l = run(w, AID.first + 45, roam, () => boss(w).x.shows > 0);
    assert.equal(lessons(l).length, 1);
    assert.ok(l.all.at(-1)!.t >= AID.first - 0.1, `${l.all.at(-1)!.t}`);
    assert.equal(boss(w).x.teach, 1);
    // It shows the way and does not walk it: no lesson brings the boss into the next stage.
    run(w, 60, roam);
    assert.equal(boss(w).stage, 2);
  });

  test(`${world}: no lesson for whoever hammers, for nobody at the glass, or when the help is off`, () => {
    const mash = fight(world);
    assert.equal(lessons(run(mash, 75, (t, w) => ({ ...roam(t, w), action: Math.floor(t * 12) % 2 === 0 }))).length, 0, "hammers");
    const none = fight(world);
    assert.equal(lessons(run(none, 75, (_t, w) => (safe(w), {}))).length, 0, "nobody");
    const off = fight(world, { aid: 0 });
    assert.equal(lessons(run(off, 75, roam)).length, 0, "off");
  });
}

test("the ghost dives at the partner in the light, hits nobody there, and stays in the light for the child to kick", () => {
  const w = fight("painting");
  run(w, AID.first + 30, roam, () => boss(w).x.teach === 1);
  const l = run(w, 14, roam, () => boss(w).act === "rest");
  assert.equal(boss(w).act, "rest");
  assert.equal(boss(w).x.light, 1);
  assert.ok(!l.all.some((x) => x.e.type === "squashed"));
  assert.ok(boss(w).dur - boss(w).t >= 5, `${boss(w).dur}`);
});

test("the pitch: the partner puts a stand up and waits behind it, and a flag sits in it", () => {
  const w = fight("popup");
  run(w, AID.first + 30, roam, () => boss(w).x.teach === 1);
  const at = boss(w).x.at;
  const l = run(w, 16, roam, () => boss(w).act === "tug");
  assert.equal(boss(w).act, "tug");
  assert.ok(w.turnedOn[at]);
  assert.ok(boss(w).parts!.some((f) => f.act === "stuck" && (f as unknown as { prop: number }).prop === at));
  assert.ok(!l.all.some((x) => x.e.type === "boss" && x.e.what === "pull"), "to pull is left to the child");
});

test("the sock: the partner waits beside a ripe pepper. As a kicker he feeds him one when two are missing, and the last one is left to the child", () => {
  for (const child of ["sprinkle", "lamine"]) {
    const w = fight("felt");
    if (active(w).kind !== child) run(w, 0.1, { swap: true });
    assert.equal(active(w).kind, child);
    const b = boss(w);
    let near = 99;
    const look = () => {
      if (!b.x.teach) return;
      const p = w.spec.props[b.x.at].pos;
      const u = units(w).find((v) => v.id === w.state.partner)!;
      near = Math.min(near, Math.hypot(u.pos[0] - p[0], u.pos[2] - p[2]));
    };
    const l = run(w, 120, roam, () => (look(), false));
    assert.ok(near < 3, `${child}: ${near}`);
    assert.equal(lessons(l).length > 1, true);
    assert.equal(b.x.hits, child === "sprinkle" ? 1 : 0, child);
  }
});
