import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { DRIZZLE_DOCK, DRIZZLE_LAMP, drizzleArc } from "../src/sim/bosses/drizzle.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { drizzle as rainbow } from "../src/sim/powers/drizzle.ts";
import { active, flatDist, partnerOf, type World } from "../src/sim/world.ts";
import { drizzle as signs } from "../src/ui/bosses/drizzle.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "cloudworks", pals: 5 } as const;
const boss = (w: World) => w.state.boss!;
const event = (w: World, what: string) => w.state.events.some((e) => e.type === "boss" && e.what === what);
const groundRing = (p: V3): V3 => [p[0], 0, p[2] + 1.12];

function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ ...LEVEL, losses, from: { wave: 3, bossStage } }));
  run(w, 13, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3, near = 0.23): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2], d = Math.hypot(x, z);
  if (d < near) return {};
  const speed = Math.min(1, d / 0.78);
  return { move: [x * speed / d, -z * speed / d] };
}

function walkTo(w: World, p: V3, grab = false): void {
  run(w, 8, () => ({ ...toward(w, p), grab }), () => flatDist(active(w).pos, p) < 0.30);
  assert.ok(flatDist(active(w).pos, p) < 0.31, `could not reach ${p}`);
}

function guide(w: World, until: () => boolean, time = 48, holdFinal = false): void {
  const b = boss(w);
  if (!until()) run(w, time, () => {
    const p = b.parts![1];
    const move = p.act === "off" ? {} : toward(w, p.pos);
    const close = ["lamp", "rain"].includes(p.act) && w.state.grabs === "grab" && flatDist(active(w).pos, p.pos) <= 1.12;
    const grab = (!!b.x.hold && (p.act !== "release" || holdFinal)) || (close && !w.held.grab);
    return { ...move, grab };
  }, until);
  assert.ok(until(), `stage ${b.stage}, hold ${b.x.hold}, band ${b.x.band}, guide ${b.parts![1].act}`);
}

test("the partner aims, traces and joins a visible rainbow without giving credit", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  for (let i = 0; i < 770 && w.state.phase !== "boss"; i++) {
    step(w, input());
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) {
      assert.equal(w.state.boss.x.actor, partnerOf(w)?.id);
      assert.equal(w.state.boss.x.rainbows, 0);
      for (const e of w.state.events) if (e.type === "boss") seen.add(e.what);
    }
  }
  assert.equal(w.state.phase, "boss");
  for (const e of ["grip", "shine", "rain", "band", "join", "slide"]) assert.ok(seen.has(e), [...seen].join());
  assert.equal(boss(w).x.band, 0);
  assert.equal(boss(w).x.aimed, 0);
});

test("touching the real knob and walking it sideways changes the actual lamp", () => {
  const w = start(1), b = boss(w), initial = b.parts![0].heading;
  run(w, 2, (t) => ({ grab: t % 0.32 < 0.14 }));
  assert.equal(b.x.hold, 0);
  assert.equal(b.x.aim, 0);
  guide(w, () => b.x.hold === 1);
  run(w, 1, { grab: true });
  assert.ok(b.x.aim < 0.4);
  assert.equal(b.x.aimed, 0);
  guide(w, () => b.x.aimed === 1);
  assert.equal(b.parts![0].act, "on");
  assert.ok(Math.abs(initial - b.parts![0].heading) > 0.75);
  assert.equal(b.x.light, 1);
  assert.deepEqual(b.parts![0].pos, DRIZZLE_LAMP);
});

test("the second lamp must be steered in the opposite direction", () => {
  const w = start(2), b = boss(w);
  guide(w, () => b.x.hold === 1);
  const gripX = active(w).pos[0];
  assert.equal(b.x.turnSign, -1);
  run(w, 0.17, { move: [1, 0], grab: true });
  assert.ok(b.x.aim < 0.13);
  guide(w, () => b.x.aimed === 1);
  assert.ok(active(w).pos[0] < gripX - 1.15);
});

test("a physically misaligned beam cannot light the band under the cloud", () => {
  const w = start(1), b = boss(w);
  guide(w, () => b.x.aimed === 1);
  run(w, 0.56);
  const p = groundRing(b.parts![5].pos);
  walkTo(w, p);
  b.parts![0].heading = -0.5;
  step(w, input());
  b.parts![0].heading = -0.5;
  step(w, input({ grab: true }));
  assert.equal(b.x.hold, 2);
  assert.equal(b.x.light, 0);
  assert.equal(b.x.band, 0);
  assert.equal(b.parts![5].act, "drop");
  run(w, 1.35, { grab: true }, () => b.x.band > 0);
  assert.equal(b.x.light, 1);
  assert.equal(b.x.band, 1);
  assert.equal(b.parts![5].act, "lit");
});

test("the next color is earned by actual rain and later colors cannot be skipped", () => {
  const w = start(2), b = boss(w);
  guide(w, () => b.x.band === 1);
  walkTo(w, groundRing(b.parts![8].pos), true);
  run(w, 0.8, { grab: true });
  assert.equal(b.x.band, 1);
  assert.equal(b.parts![5].act, "lit");
  assert.equal(b.parts![8].act, "drop");
  guide(w, () => b.x.band === 2);
  assert.ok(flatDist(b.pos, b.parts![6].pos) < 1.2);
  assert.ok(b.pos[1] >= b.parts![6].pos[1] + 0.43);
  assert.equal(b.parts![6].act, "lit");
});

test("dropping the rope preserves earned colors and lets the player take it again", () => {
  const w = start(2), b = boss(w);
  guide(w, () => b.x.band === 2);
  step(w, input());
  assert.equal(b.act, "miss");
  assert.equal(b.x.hold, 0);
  assert.equal(b.x.aimed, 1);
  assert.equal(b.x.band, 2);
  assert.ok(b.parts!.slice(5, 7).every((p) => p.act === "lit"));
  assert.equal(b.parts![1].act, "rain");
  guide(w, () => boss(w).act === "slide");
  assert.equal(b.x.rainbows, 2);
});

test("the middle color of the last rainbow waits for the companion cloud", () => {
  const w = start(3), b = boss(w), companion = b.parts![2];
  guide(w, () => b.x.band === 3);
  const middle = groundRing(b.parts![8].pos);
  run(w, 2.8, () => {
    companion.pos[0] = -7.8;
    companion.pos[2] = -1.8;
    return { ...toward(w, middle), grab: true };
  });
  assert.equal(b.x.band, 3);
  assert.equal(b.x.sync, 0);
  assert.equal(b.parts![8].act, "drop");
  run(w, 2.3, { grab: true }, () => b.x.band === 4);
  assert.equal(b.x.band, 4);
  assert.equal(b.x.sync, 1);
  assert.ok(flatDist(b.pos, companion.pos) <= 1.63);
  assert.equal(companion.act, "meet");
});

test("a fully drawn rainbow still needs release at the dock", () => {
  const w = start(3), b = boss(w);
  guide(w, () => b.x.joined === 1, 48, true);
  assert.equal(b.x.band, 7);
  run(w, 1.38, { grab: true });
  assert.equal(b.x.rainbows, 2);
  assert.equal(b.act, "join");
  put(active(w), -1, 4);
  step(w, input());
  assert.equal(b.act, "miss");
  assert.equal(b.x.band, 7);
  assert.equal(b.x.joined, 0);
  guide(w, () => boss(w).act === "slide");
  assert.equal(b.x.rainbows, 3);
  assert.equal(b.parts![4].act, "linked");
  assert.deepEqual(b.parts![3].pos, DRIZZLE_DOCK);
});

test("all the solid bands sustain a real rainbow slide and the final lift", () => {
  const w = start(3, 2), b = boss(w);
  assert.equal(b.x.rainbows, 2);
  guide(w, () => b.act === "slide");
  assert.ok(b.parts!.slice(5).every((p) => p.act === "linked"));
  run(w, 0.68);
  assert.ok(b.pos[1] > 4.5);
  const y = b.pos[1];
  run(w, 1.45);
  assert.equal(b.act, "dizzy");
  assert.ok(b.pos[1] < y - 2.4);
  assert.ok(flatDist(b.pos, drizzleArc(0)) < 0.02);
  put(active(w), b.pos[0], b.pos[2] + 0.92);
  step(w, input());
  run(w, 0.95, { grab: true }, () => b.act === "carried");
  assert.equal(b.act, "carried");
});

test("a wave strip catches a follower only after the player lights it", () => {
  const w = stage(0, 12, LEVEL), [pad, band] = w.state.idea!.parts!;
  const c = crook(w, "sneak", 12.5, 5.5);
  run(w, 1.23);
  put(c, pad.pos[0] + 0.85, pad.pos[2]);
  step(w, input());
  assert.equal(band.act, "off");
  put(active(w), pad.pos[0], pad.pos[2] + 1.1);
  put(c, pad.pos[0] + 0.85, pad.pos[2]);
  step(w, input());
  assert.equal(w.state.idea!.x.caught, 1);
  assert.equal(pad.act, "used");
  assert.ok(event(w, "caught"));
});

test("the rainbow has a real growing reach and moves three crooks in its lane", () => {
  const w = stage(0, 8, { ...LEVEL, team: ["drizzle", "lamine"] });
  const u = active(w), spots: V3[] = [[0, 0, 5.4], [0, 0, 2.8], [0, 0, 0.22], [3.40, 0, 2.78]];
  const targets = spots.map((p) => crook(w, "sneak", p[0], p[2]));
  const use = { by: u.id, kind: "drizzle" as const, hits: 0, shots: 0 };
  rainbow.start(w, u, use, targets[1]);
  assert.equal(use.shots, 1);
  const shot = w.state.powers![0];
  assert.equal(shot.act, "arc");
  assert.equal(shot.pos[1], 0.22);
  assert.equal(shot.span, 0);
  run(w, 0.19, {}, () => use.hits > 0);
  assert.equal(use.hits, 1);
  assert.ok((shot.span ?? 0) > 1.5 && (shot.span ?? 0) < 3.8);
  const before = targets[0].pos[2];
  run(w, 0.5);
  assert.equal(use.hits, 3);
  assert.equal(shot.units?.length, 3);
  assert.ok(targets[0].pos[2] > before + 0.52);
  assert.notEqual(targets[3].act, "dizzy");
  assert.ok((shot.span ?? 0) > 8.8);
});

test("the visible rainbow span ends at the actual wall and stays there through fade", () => {
  const w = stage(-12.6, 1.5, { ...LEVEL, team: ["drizzle", "lamine"] });
  const u = active(w);
  u.heading = 0;
  const before = crook(w, "sneak", -12.57, -0.92);
  const beyond = crook(w, "sneak", -12.62, -7.12);
  const use = { by: u.id, kind: "drizzle" as const, hits: 0, shots: 0 };
  rainbow.start(w, u, use, undefined);
  const shot = w.state.powers![0];
  run(w, 0.73, () => {
    put(beyond, -12.62, -7.12);
    return {};
  });
  assert.equal(shot.act, "fade");
  const span = shot.span ?? 0;
  assert.ok(span > 3.8 && span < 5.2, `span ${span}`);
  assert.equal(use.hits, 1);
  assert.ok(shot.units?.includes(before.id));
  assert.notEqual(beyond.act, "dizzy");
  run(w, 0.13);
  assert.equal(shot.span, span);
});

test("every Drizzle hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
