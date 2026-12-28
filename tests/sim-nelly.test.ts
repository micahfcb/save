import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { isFit, setAct } from "../src/sim/world.ts";
import { nelly as signs } from "../src/ui/bosses/nelly.ts";
import { NELLY_ROUTES, NELLY_WHIRL } from "../src/worlds/gogglebay.ts";
import { active, crook, input, put, run, setup, stage, type Log } from "./help/sim.ts";

const make = (bossStage: 1 | 2 | 3, seed = 7) => createWorld(setup({ world: "gogglebay", seed, pals: 5, from: { wave: 3, bossStage } }));
type World = ReturnType<typeof make>;
const boss = (w: World) => w.state.boss!;
const heard = (l: Log, what: string) => l.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(i: 1 | 2 | 3, seed?: number): World {
  const w = make(i, seed);
  run(w, 10, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}
function grab(w: World): Log {
  run(w, 0.065);
  assert.equal(w.state.grabTarget, -2);
  const l = run(w, 0.25, (t) => ({ grab: t < 0.05 }));
  assert.equal(active(w).carries, undefined);
  return l;
}
function equip(w: World): Log {
  const p = boss(w).parts![0].pos;
  put(active(w), p[0], p[2] + 0.55);
  const l = grab(w);
  assert.ok(heard(l, "on"));
  assert.equal(boss(w).x.wear, w.state.active);
  return l;
}
function toward(w: World, p: V3, speed = 0.84): Partial<Input> {
  const u = active(w), dx = p[0] - u.pos[0], dz = p[2] - u.pos[2], l = Math.hypot(dx, dz);
  return { move: l > 0.2 ? [speed * dx / l, -speed * dz / l] : [0, 0] };
}
function discover(w: World): Log {
  const b = boss(w), p = b.parts![1].pos;
  const l = run(w, 6, () => toward(w, p), () => b.x.seen === 1);
  assert.ok(heard(l, "found"));
  assert.equal(b.x.next, 1);
  return l;
}
function sprint(w: World): Log {
  const b = boss(w);
  return run(w, 12, () => {
    const p = b.x.next < NELLY_ROUTES[b.x.route].length ? b.parts![b.x.next + 1].pos : b.pos;
    return toward(w, p);
  }, () => b.act === "touch");
}

test("the short show demonstrates putting on the goggles, seeing the trail and taking them off", () => {
  const w = make(1);
  run(w, 4, {}, () => w.state.phase === "bossIntro");
  const l = run(w, 6.05, {}, () => {
    assert.equal(w.state.warnings.length, 0);
    return w.state.phase === "boss";
  });
  assert.equal(w.state.phase, "boss");
  for (const e of ["on", "found", "off", "bubble"]) assert.ok(heard(l, e), e);
  assert.equal(boss(w).x.wear, 0);
  assert.equal(boss(w).x.next, 0);
});

test("clear goggles reveal the route and reduce the actual distance moved", () => {
  const w = start(1), fast = start(1), b = boss(w);
  assert.equal(b.parts![1].act, "hidden");
  equip(w);
  assert.equal(b.x.clear, 1);
  assert.equal(b.parts![1].act, "clue");
  put(active(w), 0, 11);
  put(active(fast), 0, 11);
  run(w, 0.45, { move: [1, 0] });
  run(fast, 0.45, { move: [1, 0] });
  const slow = active(w).pos[0], normal = active(fast).pos[0];
  assert.ok(slow > 1 && slow < normal * 0.68);
  assert.ok(slow > normal * 0.45);
});

test("visiting Nelly without discovering the trail does not complete the round", () => {
  const w = start(1), b = boss(w);
  put(active(w), b.pos[0], b.pos[2]);
  const direct = run(w, 1.4, { action: true });
  assert.ok(!heard(direct, "touch"));
  assert.equal(b.x.seen, 0);
  assert.equal(b.stage, 1);
});

test("a dropped trail stays usable beyond the fade, and touching Nelly is enough", () => {
  const w = start(1), b = boss(w);
  equip(w);
  discover(w);
  assert.ok(heard(grab(w), "off"));
  assert.equal(b.x.clear, 0);
  assert.equal(b.x.hunt, 1);
  assert.equal(b.parts![2].act, "trail");
  assert.equal(w.state.grabTarget, null);
  run(w, 18);
  assert.equal(b.x.next, 1);
  assert.equal(b.parts![2].act, "trail");
  assert.ok(b.x.trail >= 0.3 && b.x.trail < 0.5);
  const l = sprint(w);
  assert.ok(heard(l, "touch"));
  assert.ok(heard(l, "bubble"));
  assert.ok(!l.ballHit && !l.kick);
  run(w, 1.2);
  assert.equal(b.stage, 2);
});

test("round two requires a wipe and the handled bag cannot reveal the real trail", () => {
  const w = start(2), b = boss(w), pack = b.parts![7];
  const l = equip(w);
  assert.ok(heard(l, "fog"));
  assert.equal(b.x.clear, 0);
  assert.equal(pack.act, "float");
  assert.ok(pack.pos[0] * b.parts![1].pos[0] < 0);
  put(active(w), pack.pos[0], pack.pos[2]);
  const cleaned = grab(w);
  assert.ok(heard(cleaned, "wipe"));
  assert.ok(heard(cleaned, "bag"));
  assert.equal(b.x.clear, 1);
  assert.equal(b.x.seen, 0);
  assert.equal(b.x.next, 0);
  discover(w);
  assert.equal(b.x.seen, 1);
});

test("the announced whirl nudges the swimmer and keeps discovered bubbles", () => {
  const w = start(3), b = boss(w);
  equip(w);
  discover(w);
  grab(w);
  run(w, 3.5, {}, () => b.act === "warn" || b.act === "whirl");
  assert.ok(b.act === "warn" || b.act === "whirl");
  if (b.act === "warn") assert.ok(w.state.warnings[0].dur >= 1.45);
  run(w, 2.2, {}, () => b.act === "whirl");
  assert.equal(b.act, "whirl");
  assert.equal(b.parts![8].act, "live");
  const a = active(w), x = NELLY_WHIRL[0] + 0.25, z = NELLY_WHIRL[2];
  put(a, x, z);
  run(w, 0.55);
  assert.ok(Math.hypot(a.pos[0] - x, a.pos[2] - z) > 0.7);
  assert.ok(isFit(a) && a.act !== "squashed");
  assert.equal(b.x.next, 1);
  assert.equal(b.x.seen, 1);
  put(a, b.parts![1].pos[0], b.parts![1].pos[2]);
  assert.ok(heard(sprint(w), "touch"));
  const end = run(w, 1.1);
  assert.ok(heard(end, "full"));
  assert.equal(b.act, "dizzy");
  put(a, b.pos[0], b.pos[2] + 1);
  run(w, 0.06);
  assert.equal(w.state.grabTarget, -1);
});

test("the hero's bubble lifts one crook, then pops and leaves him dizzy", () => {
  const w = stage(0, 12, { team: ["nelly", "lamine", "sprinkle", "ghost", "robot"] });
  const c = crook(w, "shield", 0, 9.2), side = crook(w, "shield", 2.4, 9);
  setAct(c, "rest", 30);
  setAct(side, "rest", 30);
  run(w, 0.05);
  assert.equal(w.state.target, c.id);
  step(w, input({ action: true }));
  run(w, 0.58, {}, () => w.state.powers?.[0]?.act === "lift");
  assert.equal(w.state.powers?.[0]?.act, "lift");
  assert.deepEqual(w.state.powers?.[0]?.units, [c.id]);
  run(w, 0.5);
  assert.ok(c.pos[1] > 1.55);
  assert.equal(side.act, "rest");
  run(w, 0.75);
  assert.equal(c.act, "dizzy");
  assert.equal(w.state.powers?.length, 0);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
