import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { STAR_HOME } from "../src/sim/bosses/shuriken.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { shuriken as folded } from "../src/sim/powers/shuriken.ts";
import { active, flatDist, partnerOf, type World } from "../src/sim/world.ts";
import { shuriken as signs } from "../src/ui/bosses/shuriken.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "stardojo", pals: 5 } as const;
const boss = (w: World) => w.state.boss!;
const star = (w: World) => boss(w).parts![9];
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
  const speed = Math.min(1, d / 0.85);
  return { move: [x * speed / d, -z * speed / d] };
}

function walkTo(w: World, p: V3): void {
  run(w, 8, () => toward(w, p), () => flatDist(active(w).pos, p) <= 0.27);
  assert.ok(flatDist(active(w).pos, p) <= 0.27, `could not reach ${p}`);
}

function walkBehindStar(w: World): void {
  const pos = boss(w).parts![3].pos, dx = STAR_HOME[0] - pos[0], dz = STAR_HOME[2] - pos[2], d = Math.hypot(dx, dz);
  const point: V3 = [STAR_HOME[0] + dx * 2.25 / d, 0, STAR_HOME[2] + dz * 2.25 / d];
  walkTo(w, point);
}

function turnScreen(w: World, i: number): void {
  const b = boss(w), p = b.parts![3 + i], previous = p.heading;
  walkTo(w, [p.pos[0], 0, p.pos[2] + 1.91]);
  step(w, input());
  assert.equal(w.state.grabs, "grab");
  step(w, input({ grab: true }));
  assert.equal(p.act, "turn");
  assert.ok(event(w, "turn"));
  run(w, 0.30);
  assert.ok(Math.abs(previous - p.heading) > 0.45);
  assert.equal(p.act, "aligned");
}

function kick(w: World): void {
  assert.equal(star(w).act, "ready");
  step(w, input());
  assert.equal(w.state.button, "kick");
  step(w, input({ action: true }));
  assert.equal(star(w).act, "fly");
  assert.ok(event(w, "kick"));
}

function guide(w: World, until: () => boolean, time = 42): void {
  const b = boss(w);
  run(w, time, () => {
    const p = b.parts![5], d = flatDist(active(w).pos, p.pos);
    const move = ["off", "wait"].includes(p.act) ? {} : toward(w, p.pos);
    const pivot = p.act === "pivot" && w.state.grabs === "grab" && b.parts![3 + b.x.screen].act !== "turn";
    const fire = p.act === "kick" && d < 0.7 && w.state.button === "kick" && !!b.x.clearShot;
    return { ...move, grab: pivot && !w.held.grab, action: fire && !w.held.action };
  }, until);
  assert.ok(until(), `stage ${b.stage}, mask ${b.x.mask}, banks ${b.x.banked}, star ${star(w).act}, guide ${b.parts![5].act}`);
}

test("the partner pivots a guide, kicks the thrown star and lights a lantern before play", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  for (let i = 0; i < 705 && w.state.phase !== "boss"; i++) {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) {
      assert.equal(w.state.boss.x.actor, partnerOf(w)?.id);
      assert.equal(w.state.boss.x.pins, 0);
      for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
    }
  }
  assert.equal(w.state.phase, "boss");
  for (const e of ["throw", "turn", "kick", "bank", "pin"]) assert.ok(seen.has(e), [...seen].join());
  assert.equal(boss(w).x.pins, 0);
  assert.equal(boss(w).parts![0].act, "target");
});

test("a remote press can neither rotate the bamboo nor kick the star", () => {
  const w = start(1), b = boss(w), angle = b.parts![3].heading;
  run(w, 2.5, (t) => ({ action: t % 0.4 < 0.20, grab: t % 0.55 < 0.20 }));
  assert.equal(star(w).act, "ready");
  assert.equal(b.x.mask, 0);
  assert.equal(b.parts![3].heading, angle);
  assert.equal(w.state.button, "none");
  assert.equal(w.state.grabs, "none");
  turnScreen(w, 0);
  assert.equal(b.x.mask, 1);
});

test("a physically wrong bank misses and preserves an earlier pinned star", () => {
  const w = start(2), b = boss(w), original = [...b.parts![6].pos];
  walkBehindStar(w);
  kick(w);
  const log = run(w, 5, {}, () => event(w, "miss"));
  assert.ok(log.all.some(({ e }) => e.type === "boss" && e.what === "bank"));
  assert.ok(event(w, "miss"));
  assert.equal(b.x.pins, 1);
  assert.equal(b.parts![0].act, "pinned");
  assert.deepEqual(b.parts![6].pos, original);
  run(w, 1.6, {}, () => star(w).act === "ready");
  assert.equal(star(w).act, "ready");
  assert.equal(b.x.mask, 0);
});

test("through the aligned screen the physical star hits a separate paper door", () => {
  const w = start(2), b = boss(w);
  turnScreen(w, 0);
  walkBehindStar(w);
  kick(w);
  assert.deepEqual(star(w).pos, STAR_HOME);
  const log = run(w, 3, {}, () => b.act === "pin");
  assert.equal(b.act, "pin");
  assert.equal(b.x.banked, 1);
  assert.equal(b.x.pins, 2);
  assert.equal(b.parts![0].act, "pinned");
  assert.equal(b.parts![1].act, "pinned");
  assert.ok(flatDist(b.parts![7].pos, b.parts![1].pos) < 0.1);
  assert.equal(log.all.filter(({ e }) => e.type === "boss" && e.what === "bank").length, 1);
});

test("missing the sliding door preserves both pins and keeps the adjusted guides", () => {
  const w = start(3), b = boss(w), prior = b.parts!.slice(6, 8).map((p) => [...p.pos]);
  turnScreen(w, 0);
  turnScreen(w, 1);
  walkBehindStar(w);
  run(w, 6, {}, () => Math.abs(Math.sin((b.x.clock + b.x.travel / 14.8) * 1.14) * 1.35) > 1.24);
  assert.equal(b.x.clearShot, 0);
  kick(w);
  run(w, 4, {}, () => event(w, "miss"));
  assert.ok(event(w, "miss"));
  assert.equal(b.x.banked, 2);
  assert.equal(b.x.pins, 2);
  assert.equal(b.x.mask, 3);
  assert.deepEqual(b.parts!.slice(6, 8).map((p) => p.pos), prior);
  guide(w, () => b.act === "pin");
  assert.equal(b.x.pins, 3);
});

test("the final star takes two actual banks, hits the moving paper, then can be lifted", () => {
  const w = start(3), b = boss(w), target = b.parts![2];
  guide(w, () => b.x.mask === 3);
  const old = target.pos[0];
  run(w, 0.57);
  assert.ok(Math.abs(target.pos[0] - old) > 0.14);
  const banks: V3[] = [];
  for (let i = 0; i < 1200 && boss(w).act !== "pin"; i++) {
    const p = b.parts![5], d = flatDist(active(w).pos, p.pos);
    const press = p.act === "kick" && d <= 0.7 && w.state.button === "kick" && !!b.x.clearShot;
    step(w, input({ ...(["off", "wait"].includes(p.act) ? {} : toward(w, p.pos)), action: press && !w.held.action }));
    for (const e of w.state.events) if (e.type === "boss" && e.what === "bank") banks.push(e.pos);
  }
  assert.equal(b.act, "pin");
  assert.equal(banks.length, 2);
  assert.ok(flatDist(banks[0], b.parts![3].pos) < 0.15);
  assert.ok(flatDist(banks[1], b.parts![4].pos) < 0.15);
  assert.ok(Math.abs(b.parts![8].pos[0] - target.pos[0]) <= 1.04);
  assert.equal(b.parts![8].pos[1], 1.65);
  run(w, 1.52);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 0.78);
  step(w, input());
  run(w, 1.0, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("checkpoint restores old lanterns and angled screens can still be earned", () => {
  const w = start(3, 3), b = boss(w);
  assert.equal(b.x.pins, 2);
  assert.equal(b.parts![0].act, "pinned");
  assert.equal(b.parts![1].act, "pinned");
  assert.equal(b.x.mask, 0);
  guide(w, () => b.act === "pin");
  assert.equal(b.x.pins, 3);
});

test("a wave floor ring physically throws a soft star at its follower", () => {
  const w = stage(1, 12, LEVEL), [ring, shot] = w.state.idea!.parts!;
  const c = crook(w, "sneak", 12, 6);
  run(w, 1.2);
  put(c, ring.pos[0], ring.pos[2] + 2.25);
  step(w, input());
  assert.equal(shot.act, "ready");
  put(active(w), ring.pos[0] + 1.15, ring.pos[2]);
  step(w, input());
  assert.equal(shot.act, "fly");
  run(w, 0.42, () => {
    put(c, ring.pos[0], ring.pos[2] + 2.25);
    return {};
  }, () => event(w, "caught"));
  assert.equal(w.state.idea!.x.caught, 1);
});

test("the hero throws three actual stars that pin three separate crooks", () => {
  const w = stage(0, 7, { ...LEVEL, team: ["shuriken", "lamine"] });
  const u = active(w), places: V3[] = [[-3.08, 0, 3], [0, 0, 2.75], [3.13, 0, 3.08]];
  const targets = places.map((p) => crook(w, "sneak", p[0], p[2]));
  const use = { by: u.id, kind: "shuriken" as const, hits: 0, shots: 0 };
  folded.start(w, u, use, targets[1]);
  assert.equal(use.shots, 3);
  assert.ok(w.state.powers!.every((p) => p.act === "fly" && flatDist(p.pos, u.pos) < 0.02 && p.pos[1] === 0.83));
  run(w, 0.45, () => {
    for (let i = 0; i < targets.length; i++) put(targets[i], places[i][0], places[i][2]);
    return {};
  });
  assert.equal(use.hits, 3);
  assert.ok(w.state.powers!.every((p) => p.act === "pin"));
  assert.deepEqual(w.state.powers!.map((p) => p.units![0]).sort(), targets.map((c) => c.id).sort());
});

test("every star hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
