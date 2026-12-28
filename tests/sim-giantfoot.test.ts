import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { BIGGY_BOOTS, biggyEyelet } from "../src/sim/bosses/giantfoot.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { giantfoot as littleBoots } from "../src/sim/powers/giantfoot.ts";
import { active, flatDist, partnerOf, type World } from "../src/sim/world.ts";
import { giantfoot as signs } from "../src/ui/bosses/giantfoot.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "beanstalk", pals: 5 } as const;
const boss = (w: World) => w.state.boss!;
const event = (w: World, what: string) => w.state.events.some((e) => e.type === "boss" && e.what === what);
const lace = (w: World) => boss(w).parts!.find((p) => p.id === "lace");

function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ ...LEVEL, losses, from: { wave: 3, bossStage } }));
  run(w, 12, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3, near = 0.25): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2], d = Math.hypot(x, z);
  if (d < near) return {};
  const speed = Math.min(1, d / 0.75);
  return { move: [x * speed / d, -z * speed / d] };
}

function walkTo(w: World, p: V3, grab = false): void {
  run(w, 7, () => ({ ...toward(w, p), grab }), () => flatDist(active(w).pos, p) <= 0.30);
  assert.ok(flatDist(active(w).pos, p) <= 0.30, `could not reach ${p}`);
}

function guide(w: World, until: () => boolean, time = 46, keepFinalGrip = false): void {
  const b = boss(w);
  if (!until()) run(w, time, () => {
    const p = b.parts![1];
    assert.ok(b.parts!.slice(2).length <= 13);
    const move = p.act === "off" ? {} : toward(w, p.pos);
    const take = p.act === "take" && w.state.grabs === "grab" && flatDist(active(w).pos, p.pos) < 1.10;
    const grab = (!!b.x.hold && (keepFinalGrip || p.act !== "tie")) || (take && !w.held.grab);
    return { ...move, grab };
  }, until);
  assert.ok(until(), `stage ${b.stage}, route ${b.x.route}, hold ${b.x.hold}, bow ${b.x.bow}, guide ${b.parts![1].act}`);
}

test("the partner shows a real lace and stitch without earning the child a knot", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  for (let i = 0; i < 705 && w.state.phase !== "boss"; i++) {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) {
      assert.equal(w.state.boss.x.actor, partnerOf(w)?.id);
      assert.equal(w.state.boss.x.knots, 0);
      for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
    }
  }
  assert.equal(w.state.phase, "boss");
  for (const e of ["grip", "thread", "tied"]) assert.ok(seen.has(e), [...seen].join());
  assert.equal(boss(w).x.knots, 0);
  assert.equal(boss(w).x.threaded, 0);
});

test("the loose end must be physically reached and follows the holder from a real eyelet", () => {
  const w = start(1), b = boss(w);
  run(w, 2.0, (t) => ({ grab: t % 0.3 < 0.14, action: true }));
  assert.equal(b.x.hold, 0);
  assert.equal(b.x.knots, 0);
  walkTo(w, lace(w)!.pos);
  step(w, input());
  assert.equal(w.state.grabs, "grab");
  step(w, input({ grab: true }));
  assert.equal(b.x.hold, 1);
  walkTo(w, [-1.74, 0, 1.48], true);
  assert.deepEqual(b.parts![2].pos, biggyEyelet(b, 0, false));
  assert.ok(flatDist(lace(w)!.pos, active(w).pos) < 0.04);
  assert.equal(lace(w)!.pos[1], 0.66);
  assert.equal(b.x.threaded, 0);
});

test("the first thread only catches an idle boot at the standing eyelet", () => {
  const w = start(1), b = boss(w), other = b.parts![0];
  guide(w, () => b.x.hold === 1);
  other.pos[1] = 1.1;
  walkTo(w, b.parts![1].pos, true);
  run(w, 0.65, { grab: true });
  assert.equal(b.x.knots, 0);
  assert.equal(b.x.threaded, 0);
  other.pos[1] = 0;
  step(w, input({ grab: true }));
  assert.equal(b.x.threaded, 1);
  assert.equal(b.act, "tied");
  assert.deepEqual(b.parts!.at(-1)!.pos, biggyEyelet(b, 1, false));
});

test("crossing outside the boot cannot substitute for the real underfoot path", () => {
  const w = start(2), b = boss(w);
  guide(w, () => b.x.safe === 1);
  const [x, , z] = BIGGY_BOOTS[0];
  walkTo(w, [x - 1.85, 0, z + 1.75], true);
  walkTo(w, [x + 1.92, 0, z + 1.75], true);
  assert.equal(b.x.cross, 0);
  assert.equal(b.x.knots, 1);
  assert.equal(b.x.threaded, 1);
});

test("the raised left sole actually clears the player and completes the second knot", () => {
  const w = start(2), b = boss(w);
  guide(w, () => event(w, "cross"));
  assert.equal(b.x.cross, 1);
  assert.ok(b.pos[1] >= 0.91);
  assert.ok(Math.abs(active(w).pos[2] - BIGGY_BOOTS[0][2]) < 0.80);
  assert.equal(b.x.threaded, 1);
  assert.equal(b.x.knots, 2);
  const h = b.pos[1];
  step(w, input());
  assert.ok(b.pos[1] > 0.80 && b.pos[1] < h);
  run(w, 0.5, {}, () => event(w, "stomp"));
  assert.ok(event(w, "stomp"));
});

test("a missed landing drops the loose end while retaining the eyelet stitch", () => {
  const w = start(2), b = boss(w);
  guide(w, () => b.x.safe === 1);
  walkTo(w, [BIGGY_BOOTS[0][0] + 0.28, 0, BIGGY_BOOTS[0][2]], true);
  run(w, 3.3, { grab: true }, () => b.act === "miss");
  assert.equal(b.act, "miss");
  assert.equal(b.x.cross, 0);
  assert.equal(b.x.threaded, 1);
  assert.equal(b.x.knots, 1);
  assert.equal(b.x.hold, 0);
  assert.ok(b.parts!.slice(2).filter((p) => p.id === "thread").length >= 3);
  step(w, input());
  guide(w, () => boss(w).act === "tied");
  assert.equal(b.x.knots, 2);
});

test("the first bow loop stays secured when the child lets go early", () => {
  const w = start(3), b = boss(w);
  guide(w, () => b.x.bow === 4);
  assert.equal(b.x.cross, 1);
  const loop = b.parts!.slice(8, 12).map((p) => [...p.pos]);
  step(w, input());
  assert.equal(b.act, "miss");
  assert.equal(b.x.bow, 4);
  assert.equal(b.x.cross, 1);
  assert.equal(b.x.threaded, 1);
  assert.equal(b.x.knots, 2);
  assert.deepEqual(b.parts!.slice(8, 12).map((p) => p.pos), loop);
  guide(w, () => boss(w).act === "tied");
  assert.equal(b.x.knots, 3);
});

test("both physical bow loops need a release at the knot before Biggy can be lifted", () => {
  const w = start(3), b = boss(w);
  guide(w, () => b.x.route === 5, 46, true);
  assert.equal(b.x.bow, 7);
  assert.equal(b.x.knots, 2);
  assert.equal(b.x.hold, 1);
  run(w, 2, { grab: true });
  assert.equal(b.x.knots, 2);
  step(w, input());
  assert.equal(b.act, "tied");
  assert.equal(b.x.knots, 3);
  assert.ok(b.parts!.slice(2).length <= 13);
  run(w, 1.65);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 0.86);
  step(w, input());
  run(w, 1, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("the checkpoint after a loss preserves the earned knots", () => {
  const w = start(3, 3), b = boss(w);
  assert.equal(b.x.knots, 2);
  assert.equal(b.x.hold, 0);
  guide(w, () => b.act === "tied");
  assert.equal(b.x.knots, 3);
});

test("a wave lace trips a crook only when the player has pulled it taut", () => {
  const w = stage(0, 12, LEVEL), [p, , end] = w.state.idea!.parts!;
  const c = crook(w, "sneak", 12, 5.5);
  run(w, 1.25);
  put(c, p.pos[0], p.pos[2]);
  step(w, input());
  assert.equal(w.state.idea!.x.caught, 0);
  put(active(w), p.pos[0], p.pos[2] + 1.25);
  put(c, p.pos[0], p.pos[2]);
  step(w, input());
  assert.equal(w.state.idea!.x.caught, 1);
  assert.equal(p.act, "used");
  assert.equal(end.id, "lace");
  assert.ok(event(w, "caught"));
});

test("two actual little boots land at ground level on two different crooks", () => {
  const w = stage(0, 7, { ...LEVEL, team: ["giantfoot", "lamine"] });
  const u = active(w), spots: V3[] = [[-3.08, 0, 3], [3.13, 0, 3.08]];
  const targets = spots.map((p, i) => crook(w, i ? "shield" : "sneak", p[0], p[2]));
  const use = { by: u.id, kind: "giantfoot" as const, hits: 0, shots: 0 };
  littleBoots.start(w, u, use, targets[1]);
  assert.equal(use.shots, 2);
  assert.ok(w.state.powers!.every((p) => p.act === "fall" && p.pos[1] === 4.2));
  run(w, 0.58, () => {
    for (let i = 0; i < targets.length; i++) put(targets[i], spots[i][0], spots[i][2]);
    return {};
  });
  assert.equal(use.hits, 2);
  assert.ok(w.state.powers!.every((p) => p.act === "stomp" && p.pos[1] === 0));
  assert.deepEqual(w.state.powers!.map((p) => p.units![0]).sort(), targets.map((c) => c.id).sort());
});

test("every Biggy hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
