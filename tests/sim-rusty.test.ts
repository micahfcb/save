import assert from "node:assert/strict";
import { test } from "node:test";
import type { Input, V3 } from "../src/contract.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { rusty as sprig } from "../src/sim/powers/rusty.ts";
import { flatDist, type World } from "../src/sim/world.ts";
import { rusty as signs } from "../src/ui/bosses/rusty.ts";
import { active, crook, input, put, run, setup, stage } from "./help/sim.ts";

const LEVEL = { world: "wildforest" as const, seed: 13, pals: 3 };
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find(p => p.id === id)!;
const egg = (w: World) => part(w, "egg");
const parts = (w: World, id: string) => boss(w).parts!.filter(p => p.id === id);
const event = (w: World, what: string) => w.state.events.some(e => e.type === "boss" && e.what === what);
const said = (log: ReturnType<typeof run>, what: string) => log.all.some(({ e }) => e.type === "boss" && e.what === what);

function start(bossStage: 1 | 2 | 3, losses = 0): World {
  const w = createWorld(setup({ ...LEVEL, losses, from: { wave: 3, bossStage } }));
  run(w, 13, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
}

function toward(w: World, p: V3, near = .20): Partial<Input> {
  const a = active(w), x = p[0] - a.pos[0], z = p[2] - a.pos[2], d = Math.hypot(x, z);
  if (d < near) return {};
  const s = Math.min(1, d / .85);
  return { move: [s * x / d, -s * z / d] };
}

function approach(w: World, p: V3): void {
  const reached = () => flatDist(active(w).pos, p) <= .34;
  run(w, 8, () => toward(w, p), reached);
  assert.ok(reached(), `could not reach ${p}`);
}

function grab(w: World): void {
  step(w, input());
  step(w, input({ grab: true }));
}

function guide(w: World, done: () => boolean, seconds = 35): void {
  const b = boss(w);
  run(w, seconds, () => {
    const next = part(w, "guide"), p = egg(w);
    const moving = next.act !== "off" && next.act !== "release";
    const hold = p.act === "held" && next.act !== "release";
    const press = !w.held.grab && p.act === "ready" && w.state.grabs === "grab" && flatDist(active(w).pos, p.pos) <= 1.14;
    return { ...(moving ? toward(w, next.pos) : {}), grab: hold || press };
  }, done);
  assert.ok(done(), `stage ${b.stage} act ${b.act} stone ${b.x.stone} saved ${b.x.saved}`);
}

test("the partner carries a real egg across the stones in the demonstration without earning it", () => {
  const w = createWorld(setup({ ...LEVEL, from: { wave: 3, bossStage: 1 } }));
  const log = run(w, 13, () => {
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss?.x.demo) assert.equal(boss(w).x.saved, 0);
    return {};
  }, () => w.state.phase === "boss");
  for (const what of ["lift", "stone", "bow", "offer", "roll", "return"]) assert.ok(said(log, what), what);
  assert.equal(boss(w).x.saved, 0);
  assert.equal(boss(w).x.stone, 0);
  assert.equal(egg(w).act, "ready");
});

test("kicking cannot take an egg or make Rusty vulnerable", () => {
  const w = start(1), b = boss(w);
  approach(w, egg(w).pos);
  const log = run(w, 1.1, t => ({ action: Math.floor(t * 16) % 2 === 0 }));
  assert.equal(w.state.button, "none");
  assert.equal(b.x.carried, 0);
  assert.equal(b.solid, 0);
  assert.equal(b.act, "seek");
  assert.ok(log.all.every(({ e }) => e.type !== "kick" && e.type !== "ballHit"));
  grab(w);
  assert.equal(b.act, "carry");
  assert.equal(egg(w).act, "held");
});

test("stones count actual visits, and a wet footstep slips safely into a nearby leaf", () => {
  const w = start(1), b = boss(w), p = egg(w);
  guide(w, () => b.act === "carry");
  run(w, .56, { grab: true });
  assert.equal(b.x.stone, 0);
  guide(w, () => b.x.stone === 1);
  const first = parts(w, "stone")[0];
  assert.equal(first.act, "crossed");
  run(w, 3, () => ({ ...toward(w, [6.12, 0, 4.34]), grab: true }), () => b.act === "slip");
  assert.equal(b.act, "slip");
  assert.ok(event(w, "slip"));
  assert.equal(b.x.stone, 1);
  const leaf = parts(w, "leaf")[0];
  assert.equal(leaf.act, "catch");
  assert.ok(flatDist(leaf.pos, p.pos) <= 2.46 + 1e-7);
  run(w, .74);
  assert.equal(p.act, "ready");
  assert.equal(p.pos[1], .31);
  assert.equal(flatDist(p.pos, leaf.pos), 0);
  guide(w, () => b.act === "receive");
  assert.equal(b.x.stone, 3);
  assert.equal(first.act, "crossed");
});

test("an uncovered gust drops only this egg, while waiting under the roof clears the crossing", () => {
  const w = start(2, 2), b = boss(w);
  guide(w, () => b.act === "shelter");
  const gust = part(w, "wind"), canopy = parts(w, "leaf")[1];
  assert.equal(gust.act, "warn");
  assert.equal(b.x.stone, 1);
  put(active(w), canopy.pos[0] + 2.05, canopy.pos[2] + .4);
  run(w, 1.75, { grab: true }, () => b.act === "slip");
  assert.equal(b.act, "slip");
  assert.equal(b.x.saved, 1);
  assert.equal(b.x.stone, 1);
  assert.equal(b.x.safe, 0);
  guide(w, () => b.act === "shelter");
  run(w, .9, () => ({ ...toward(w, canopy.pos), grab: true }));
  assert.equal(b.act, "shelter");
  assert.equal(canopy.act, "safe");
  assert.equal(w.state.hint, "rusty-still");
  guide(w, () => b.x.safe === 1);
  assert.ok(event(w, "shelter"));
  assert.equal(b.act, "carry");
  assert.equal(b.x.gust, 0);
  assert.equal(b.x.saved, 1);
});

test("the late egg rolls down before it can be picked up", () => {
  const w = start(3, 4), b = boss(w), p = egg(w), origin = [...p.pos] as V3;
  assert.equal(b.x.saved, 2);
  assert.equal(p.act, "roll");
  put(active(w), p.pos[0], p.pos[2]);
  grab(w);
  assert.equal(b.x.carried, 0);
  run(w, .40);
  assert.ok(flatDist(origin, p.pos) > .36 && p.pos[1] > .40);
  run(w, .57);
  assert.equal(p.act, "ready");
  assert.equal(p.pos[1], .31);
  guide(w, () => b.x.carried === 1);
});

test("the hatch bows open first and releases the egg into the measured nest", () => {
  const w = start(1), b = boss(w);
  guide(w, () => b.act === "carry" && b.x.stone === parts(w, "stone").length);
  assert.equal(w.state.hint, "rusty-nest");
  guide(w, () => b.act === "bow");
  const rim = part(w, "tray"), p = egg(w);
  assert.equal(b.x.saved, 0);
  assert.ok(Math.abs(rim.pos[2] - b.pos[2] - 1.025) < 1e-7);
  assert.equal(rim.pos[1], .51);
  run(w, .42, { grab: true });
  assert.equal(b.act, "bow");
  assert.ok(b.x.hatch > .4 && b.x.hatch < .65);
  step(w, input());
  assert.equal(b.act, "slip");
  assert.equal(b.x.stone, 3);
  assert.equal(b.x.saved, 0);
  guide(w, () => part(w, "guide").act === "release");
  assert.equal(b.act, "offer");
  assert.equal(b.x.hatch, 1);
  step(w, input());
  assert.equal(b.act, "receive");
  assert.equal(p.act, "roll");
  assert.equal(b.x.saved, 0);
  run(w, .74);
  assert.equal(p.act, "nested");
  assert.equal(p.pos[1], .97);
  assert.equal(flatDist(p.pos, rim.pos), 0);
  assert.equal(b.x.saved, 1);
});

test("the third egg opens the hatch on surrender and leaves the normal final grab", () => {
  const w = start(3, 3), b = boss(w);
  guide(w, () => b.act === "surrender");
  assert.equal(b.x.saved, 3);
  assert.equal(b.x.hatch, 1);
  assert.equal(egg(w).act, "nested");
  run(w, 1.35);
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + .73);
  grab(w);
  assert.equal(b.act, "carried");
});

test("wave moss opens only after the hero brushes the leaf and holds a nearby crook", () => {
  const w = stage(0, 11, LEVEL), p = w.state.idea!.parts!.find(q => q.id === "moss")!;
  const c = crook(w, "sneak", p.pos[0], p.pos[2]);
  run(w, 1.35, () => { put(c, p.pos[0], p.pos[2]); return {}; });
  assert.equal(p.act, "ready");
  put(active(w), p.pos[0] + .72, p.pos[2]);
  put(c, p.pos[0] + .17, p.pos[2] - .44);
  step(w, input());
  assert.equal(c.act, "dizzy");
  assert.ok(event(w, "sprout") && event(w, "caught"));
  assert.equal(w.state.idea!.x.caught, 1);
});

test("one low sprig grows only on contact and holds a nearby group", () => {
  const w = stage(0, 10, { ...LEVEL, team: ["rusty", "lamine"] }), a = active(w);
  const pos: V3[] = [[0, 0, 5.67], [-.83, 0, 5.33], [.82, 0, 5.24]];
  const targets = pos.map(p => crook(w, "sneak", p[0], p[2]));
  const use = { by: a.id, kind: "rusty" as const, hits: 0, shots: 0 };
  sprig.start(w, a, use, targets[0]);
  assert.equal(use.shots, 1);
  const shot = w.state.powers![0];
  assert.equal(shot.act, "sprig");
  assert.equal(shot.pos[1], .12);
  run(w, .72, () => {
    targets.forEach((c, i) => put(c, pos[i][0], pos[i][2]));
    return {};
  });
  assert.equal(shot.act, "moss");
  assert.equal(shot.pos[1], .12);
  assert.equal(use.hits, 3);
  assert.ok(targets.every(c => c.act === "dizzy"));
});

test("the stones and shelter marks suffice without text or its pointer", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const s = ((seed - 1) % 3 + 1) as 1 | 2 | 3;
    const w = createWorld(setup({ ...LEVEL, seed, pals: seed + 9, from: { wave: 3, bossStage: s } }));
    const cam = createCamera(), player = PLAYERS[seed % 2 ? "beginner" : "planner"](seed);
    for (let i = 0; i < 60 * 76 && w.state.phase !== "won"; i++) {
      const visible = { ...w.state, hint: null, hintAt: null };
      step(w, player(visible, cam(visible)));
    }
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${s}, act ${boss(w).act}`);
  }
});

test("Rusty Bot hint lines use at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
