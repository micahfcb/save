import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { grain as clumps } from "../src/sim/powers/grain.ts";
import { active, flatDist, partnerOf, type World } from "../src/sim/world.ts";
import { grain as signs } from "../src/ui/bosses/grain.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "ricepaddy", pals: 5 } as const;
const boss = (w: World) => w.state.boss!;
const event = (w: World, what: string) => w.state.events.some((e) => e.type === "boss" && e.what === what);

function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ ...LEVEL, losses, from: { wave: 3, bossStage } }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3, near = 0.22): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2], d = Math.hypot(x, z);
  if (d < near) return {};
  const speed = Math.min(1, d / 0.86);
  return { move: [x * speed / d, -z * speed / d] };
}

function reach(w: World, p: V3): void {
  run(w, 6, () => toward(w, p), () => flatDist(active(w).pos, p) <= 0.31);
  assert.ok(flatDist(active(w).pos, p) <= 0.31, `could not reach ${p} from ${active(w).pos}`);
}

function guide(w: World, finish: () => boolean, time = 35): void {
  const b = boss(w);
  run(w, time, () => {
    const p = b.parts![3], move = p.act === "off" ? {} : toward(w, p.pos);
    const onHandle = b.act === "ready" && w.state.grabs === "grab";
    const onCorner = b.act === "tuck" && w.state.grabs === "grab";
    return { ...move, grab: b.x.hold === 1 || ((onHandle || onCorner) && !w.held.grab) };
  }, finish);
  assert.ok(finish(), `stage ${b.stage}, act ${b.act}, grain ${b.x.grains}, shown ${b.parts![3].act}`);
}

function grab(w: World, side: -1 | 1): void {
  const b = boss(w), hand = b.parts![side < 0 ? 1 : 2];
  reach(w, hand.pos);
  step(w, input());
  step(w, input({ grab: true }));
  assert.equal(b.act, "fold");
  assert.equal(b.x.side, side);
}

function pull(w: World, side: -1 | 1): void {
  const b = boss(w);
  grab(w, side);
  run(w, 3, () => ({ ...toward(w, b.parts![3].pos), grab: true }), () => b.act !== "fold");
  assert.equal(b.x[side === -1 ? "leftDone" : "rightDone"], 1);
}

test("the partner collects and folds both ends in the demo without awarding a roll", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  let good = false;
  for (let i = 0; i < 710 && w.state.phase !== "boss"; i++) {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) {
      assert.equal(w.state.boss.x.actor, partnerOf(w)?.id);
      assert.equal(w.state.boss.x.rolls, 0);
      good ||= event(w, "rolled");
    }
  }
  assert.equal(w.state.phase, "boss");
  assert.equal(good, true);
  assert.equal(boss(w).x.grains, 0);
  assert.equal(boss(w).x.left, 0);
  assert.equal(boss(w).x.right, 0);
});

test("grains count only as the active hero physically collects them", () => {
  const w = start(1), b = boss(w), rice = b.parts!.slice(4);
  run(w, 4);
  assert.equal(b.x.grains, 0);
  reach(w, rice[0].pos);
  assert.equal(rice[0].act, "taken");
  assert.equal(b.x.grains, 1);
  assert.equal(b.act, "gather");
  assert.ok(b.size > 1);
  reach(w, rice[1].pos);
  assert.equal(b.x.grains, 2);
  assert.equal(b.act, "lead");
});

test("Rice needs to reach the mat himself before either handle can be grabbed", () => {
  const w = start(1), b = boss(w);
  const h = b.parts![1].pos;
  put(active(w), h[0], h[2]);
  run(w, 1.1, { grab: true });
  assert.equal(b.x.grains, 0);
  assert.equal(b.x.left, 0);
  assert.equal(b.act, "gather");
  guide(w, () => b.act === "ready");
  const [x, , z] = b.parts![0].pos;
  assert.ok(Math.abs(b.pos[0] - x) < 1.04 && Math.abs(b.pos[2] - z) < 0.92);
  assert.equal(b.x.centered, 1);
});

test("holding still cannot fold the mat; moving inward visibly lifts the held side only", () => {
  const w = start(1), b = boss(w);
  guide(w, () => b.act === "ready");
  grab(w, -1);
  run(w, 1.25, { grab: true });
  assert.ok(b.x.left < 0.3);
  assert.equal(b.x.right, 0);
  assert.equal(b.x.leftDone, 0);
  run(w, 1.3, () => ({ ...toward(w, b.parts![3].pos), grab: true }), () => b.x.leftDone === 1);
  assert.equal(b.x.leftDone, 1);
  assert.equal(b.x.rightDone, 0);
  assert.ok(b.x.left > 0.7);
});

test("an interrupted second pull keeps the first seam and the gathered rice", () => {
  const w = start(1), b = boss(w);
  guide(w, () => b.act === "ready");
  pull(w, -1);
  grab(w, 1);
  run(w, 0.10, () => ({ ...toward(w, b.parts![3].pos), grab: true }));
  step(w, input());
  assert.equal(b.act, "miss");
  run(w, 0.45);
  assert.equal(b.act, "ready");
  assert.equal(b.x.leftDone, 1);
  assert.equal(b.x.left, 1);
  assert.equal(b.x.right, 0);
  assert.equal(b.x.grains, 2);
  pull(w, 1);
  assert.equal(b.act, "rolled");
});

test("the second mat physically slides before centering and locks once Rice is on it", () => {
  const w = start(2), b = boss(w), mat = b.parts![0];
  run(w, 0.65);
  const a = mat.pos[0];
  run(w, 0.6);
  assert.ok(Math.abs(mat.pos[0] - a) >= 0.42);
  guide(w, () => b.act === "ready");
  const stopped = mat.pos[0];
  run(w, 2);
  assert.equal(mat.pos[0], stopped);
  assert.equal(b.x.centered, 1);
  pull(w, 1);
  if (b.act === "miss") guide(w, () => b.act === "ready");
  pull(w, -1);
  if (b.act !== "rolled") guide(w, () => b.act === "rolled");
});

test("the heavier third roll sheds two physical clusters before they can be gathered", () => {
  const w = start(3), b = boss(w), extra = b.parts!.slice(6);
  assert.ok(extra.every((p) => p.act === "off"));
  guide(w, () => b.x.grains === 2);
  assert.ok(extra.every((p) => p.act === "fall" && p.pos[1] > 0.5));
  run(w, 0.76);
  assert.ok(extra.every((p) => p.act === "loose" && p.pos[1] < 0.03));
  assert.equal(b.x.grains, 2);
  guide(w, () => b.act === "lead");
  assert.equal(b.x.grains, 4);
});

test("the heavy roll opens a real corner that must be tucked in place", () => {
  const w = start(3), b = boss(w);
  guide(w, () => b.act === "ready");
  assert.equal(b.x.grains, 4);
  const first = active(w).pos[0] < b.parts![0].pos[0] ? -1 : 1;
  pull(w, first);
  if (!(b.x.loose)) pull(w, first === -1 ? 1 : -1);
  run(w, 0.42, {}, () => b.act === "tuck");
  assert.equal(b.act, "tuck");
  const loose = b.x.loose;
  assert.ok(loose === -1 || loose === 1);
  assert.ok(b.x[loose === -1 ? "left" : "right"] < 0.89);
  assert.equal(b.x[loose === -1 ? "leftDone" : "rightDone"], 1);
  put(active(w), 8, 6);
  step(w, input({ grab: true }));
  assert.equal(b.x.loose, loose);
  step(w, input());
  reach(w, b.parts![3].pos);
  step(w, input({ grab: true }));
  assert.equal(b.x.loose, 0);
  assert.equal(b.x.tucked, 1);
  assert.equal(b.x.grains, 4);
  if (boss(w).act !== "rolled") guide(w, () => boss(w).act === "rolled");
  assert.equal(b.x.rolls, 3);
});

test("all three wraps lead to a real dizzy boss that can be lifted", () => {
  const w = start(1), b = boss(w);
  for (const n of [1, 2, 3]) {
    assert.equal(b.stage, n);
    guide(w, () => b.act === "rolled");
    assert.equal(b.x.rolls, n);
    run(w, 1.45);
  }
  assert.equal(b.act, "dizzy");
  const [x, , z] = b.pos;
  put(active(w), x, z + 0.82);
  step(w, input());
  run(w, 1, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("the checkpoint after a loss preserves earlier wraps", () => {
  const w = start(2, 3), b = boss(w);
  assert.equal(b.x.rolls, 1);
  guide(w, () => b.act === "rolled");
  assert.equal(b.x.rolls, 2);
});

test("a wave patch glues its follower only after the player brushes it", () => {
  const w = stage(1, 12, LEVEL), [pad, rice] = w.state.idea!.parts!;
  const bad = crook(w, "sneak", 13.4, 5.5);
  run(w, 1.25);
  put(bad, pad.pos[0], pad.pos[2]);
  step(w, input());
  assert.equal(pad.act, "sit");
  assert.equal(rice.act, "loose");
  put(active(w), pad.pos[0] + 0.97, pad.pos[2]);
  put(bad, pad.pos[0], pad.pos[2] - 0.28);
  step(w, input());
  assert.equal(w.state.idea!.x.caught, 1);
  assert.equal(pad.act, "used");
  assert.equal(rice.act, "taken");
  assert.ok(event(w, "caught"));
});

test("the hero launches three actual clumps that glue three separate crooks", () => {
  const w = stage(0, 7, { ...LEVEL, team: ["grain", "lamine"] });
  const hero = active(w);
  const positions: V3[] = [[-3.1, 0, 3], [0, 0, 2.84], [3.18, 0, 3.22]];
  const targets = positions.map((p) => crook(w, "sneak", p[0], p[2]));
  const use = { by: hero.id, kind: "grain" as const, hits: 0, shots: 0 };
  clumps.start(w, hero, use, targets[1]);
  assert.equal(use.shots, 3);
  assert.ok(w.state.powers!.every((p) => p.act === "lob" && flatDist(p.pos, hero.pos) < 0.03 && p.pos[1] === 0.86));
  run(w, 0.5, () => {
    for (let i = 0; i < targets.length; i++) put(targets[i], positions[i][0], positions[i][2]);
    return {};
  });
  assert.equal(use.hits, 3);
  assert.ok(w.state.powers!.every((p) => p.act === "glue" && p.pos[1] === 0.18));
  assert.deepEqual(w.state.powers!.map((p) => p.units![0]).sort(), targets.map((u) => u.id).sort());
});

test("each grain hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
