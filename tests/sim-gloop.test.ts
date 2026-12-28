import assert from "node:assert/strict";
import { test } from "node:test";
import { GLOOP_FLASKS, GLOOP_PORT } from "../src/sim/bosses/gloop.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera, run as play } from "../src/sim/players/run.ts";
import { active, flatDist, setAct, type World } from "../src/sim/world.ts";
import { gloop as signs } from "../src/ui/bosses/gloop.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 = 1, seed = 7, losses = 0) => {
  const w = createWorld(setup({ world: "slimelab", seed, losses, from: { wave: 3, bossStage } }));
  run(w, 11, {}, () => w.state.phase === "boss");
  assert.equal(w.state.phase, "boss");
  return w;
};
const boss = (w: World) => w.state.boss!;
const part = (w: World, id: string) => boss(w).parts!.find((p) => p.id === id)!;

function take(w: World, i: number) {
  const p = part(w, "flask" + i);
  put(active(w), p.pos[0], p.pos[2] + .52);
  run(w, .10);
  run(w, .48, { grab: true }, () => boss(w).x.held === i);
  assert.equal(p.act, "held");
  assert.equal(boss(w).x.held, i);
  return p;
}
function intoMixer(w: World): void {
  put(active(w), GLOOP_PORT[0], GLOOP_PORT[2] + .52);
  run(w, .09);
  run(w, .42, { grab: true }, () => boss(w).act === "pour");
  assert.equal(boss(w).act, "pour");
}
function dose(w: World, i: number): void {
  const p = take(w, i);
  intoMixer(w);
  run(w, 1.05, { grab: true }, () => p.act === "empty");
  assert.equal(p.act, "empty");
  assert.equal(boss(w).x["fill" + i], 0);
}

test("the opening partner carries and pours one flask without opening a door", () => {
  const w = createWorld(setup({ world: "slimelab", from: { wave: 3, bossStage: 1 } }));
  const show = run(w, 11, {}, () => w.state.phase === "boss");
  const said = show.all.flatMap(({ e }) => e.type === "boss" ? [e.what] : []);
  assert.ok(said.includes("take") && said.includes("pour") && said.includes("drop"));
  assert.ok(!said.includes("door") && !said.includes("eye"));
  assert.equal(boss(w).x.eyes, 0);
  assert.equal(boss(w).x.rounds, 0);
  assert.equal(part(w, "flask0").act, "stock");
});

test("walking carries the flask and an interrupted tilt keeps its actual volume", () => {
  const w = start(), b = boss(w), p = take(w, 0);
  const x = p.pos[0];
  run(w, .43, { move: [1, 0] });
  assert.ok(p.pos[0] > x + 1.65);
  intoMixer(w);
  run(w, .46, { grab: true });
  const progress = b.x.pour, liquid = b.x.fill0;
  assert.ok(progress > .15 && progress < .83);
  assert.ok(p.dur < -1.35);
  assert.ok(Math.abs(liquid + progress - 1) < .001);
  assert.ok(b.parts!.some((q) => q.id === "drop0" && q.act === "pour"));
  run(w, .32);
  assert.equal(b.act, "mix");
  assert.equal(p.act, "held");
  assert.equal(b.x.fill0, liquid);
  assert.equal(b.x.pour, progress);
  intoMixer(w);
  run(w, 1, { grab: true }, () => p.act === "empty");
  assert.equal(b.x.mask, 1);
  assert.equal(p.act, "empty");
  assert.equal(part(w, "door0").act, "lock");
  assert.equal(b.x.eyes, 0);
});

test("ring and diamond open the purple door in either pour order", () => {
  for (const [first, second] of [[0, 1], [1, 0]]) {
    const w = start(), b = boss(w), lock = part(w, "door0");
    dose(w, first);
    assert.equal(b.x.mask, 1 << first);
    assert.equal(lock.act, "lock");
    dose(w, second);
    assert.equal(b.x.mix, 0);
    run(w, .61);
    assert.equal(b.act, "send");
    assert.equal(part(w, "mix").act, "send");
    const splash = run(w, 1.15, {}, () => b.act === "open");
    assert.ok(splash.all.some(({ e }) => e.type === "boss" && e.what === "door"));
    assert.equal(lock.act, "open");
    assert.equal(b.x.eyes, 1);
    assert.equal(b.x.rounds, 1);
    assert.equal(part(w, "door1").act, "wait");
  }
});

test("the wrong two shapes pour back and leave a prior lock and eye open", () => {
  const w = start(2), b = boss(w);
  dose(w, 0);
  dose(w, 1);
  assert.equal(b.x.mix, 0);
  const rejected = run(w, .72, {}, () => b.x.refund === 1);
  assert.ok(rejected.all.some(({ e }) => e.type === "boss" && e.what === "wrong"));
  run(w, .35);
  assert.equal(part(w, "mix").act, "return");
  assert.ok(b.parts!.some((p) => p.id === "drop1" && p.act === "return"));
  run(w, 1.1);
  assert.equal(b.stage, 2);
  assert.equal(b.x.eyes, 1);
  assert.equal(b.x.rounds, 1);
  assert.equal(part(w, "door0").act, "open");
  assert.equal(part(w, "door1").act, "lock");
  assert.equal(b.x.mask, 0);
  assert.equal(b.x.mix, -1);
  assert.deepEqual([b.x.fill0, b.x.fill1, b.x.fill2], [1, 1, 1]);
  assert.deepEqual(part(w, "flask1").pos, GLOOP_FLASKS[1]);
});

test("Gloop tips a needed flask over without losing the matched first dose", () => {
  const w = start(2), b = boss(w);
  dose(w, 1);
  assert.equal(b.act, "spill");
  assert.equal(b.x.mask, 2);
  const mess = run(w, .96);
  assert.ok(mess.all.some(({ e }) => e.type === "boss" && e.what === "spill"));
  assert.equal(b.act, "mix");
  const yellow = part(w, "flask2");
  assert.equal(yellow.act, "spill");
  assert.ok(flatDist(yellow.pos, GLOOP_FLASKS[2]) > 1.15);
  assert.equal(b.x.fill2, 1);
  assert.equal(b.x.mask, 2);
  dose(w, 2);
  assert.equal(b.x.mix, 1);
  run(w, 2.3, {}, () => b.stage === 3);
  assert.equal(b.x.eyes, 3);
  assert.equal(part(w, "door1").act, "open");
});

test("a ring and cross reveal the last eye and start the usual catch", () => {
  const w = start(3, 7, 1), b = boss(w);
  assert.equal(b.x.eyes, 3);
  dose(w, 2);
  dose(w, 0);
  assert.equal(b.x.mix, 2);
  const end = run(w, 4.4, {}, () => b.act === "dizzy");
  assert.ok(end.all.some(({ e }) => e.type === "boss" && e.what === "burst"));
  assert.equal(part(w, "door2").act, "open");
  assert.equal(b.x.eyes, 7);
  assert.equal(b.x.rounds, 3);
  assert.equal(b.act, "dizzy");
});

test("the wave mixer needs two real deliveries before it catches someone", () => {
  const w = stage(0, 14, { world: "slimelab" });
  const idea = w.state.idea!, parts = idea.parts!, hero = active(w);
  run(w, 1.45);
  const c = crook(w, "shield", .7, 2.8);
  setAct(c, "rest", 99);
  for (let i = 0; i < 2; i++) {
    const p = parts[i];
    put(hero, p.pos[0], p.pos[2] + .55);
    run(w, .18, { move: [0, 1] }, () => p.act === "held");
    assert.equal(p.act, "held");
    put(hero, GLOOP_PORT[0], GLOOP_PORT[2] + .4);
    run(w, 1, {}, () => p.act === "empty");
    assert.equal(p.act, "empty");
    assert.equal(c.act, "rest");
  }
  assert.equal(parts[3].act, "ready");
  const pulse = run(w, .25);
  assert.equal(c.act, "dizzy");
  assert.ok(pulse.all.some(({ e }) => e.type === "boss" && e.what === "caught"));
});

test("one slime glob swallows and spits one crook while the next stays upright", () => {
  const w = stage(0, 11, { world: "slimelab", team: ["gloop", "lamine", "sprinkle"], joined: ["gloop"] });
  const first = crook(w, "shield", 0, 7), second = crook(w, "shield", .1, 4.2);
  setAct(first, "rest", 99);
  setAct(second, "rest", 99);
  run(w, .07);
  assert.equal(w.state.button, "power");
  step(w, input({ action: true }));
  assert.equal(w.state.powers!.length, 1);
  const shot = w.state.powers![0];
  assert.equal(shot.r, .65);
  run(w, .55, {}, () => shot.act === "gulp");
  assert.equal(shot.act, "gulp");
  assert.deepEqual(shot.units, [first.id]);
  assert.equal(first.act, "stuck");
  const beforeSwallow = first.pos[2];
  run(w, .42, {}, () => shot.act === "spit");
  assert.equal(shot.act, "spit");
  const swallowed = first.pos[2];
  assert.ok(swallowed > beforeSwallow + .65);
  run(w, .27);
  assert.equal(first.act, "dizzy");
  assert.ok(first.pos[2] < swallowed - .55);
  assert.equal(second.act, "rest");
});

test("twelve visual-only beginners mix by the door stamps and finish the catch", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const w = start(1, seed), hand = PLAYERS.beginner(seed), camera = createCamera();
    run(w, 125, () => hand({ ...w.state, hint: null, hintAt: null }, camera(w.state)), () => w.state.phase === "won");
    assert.equal(w.state.phase, "won", `seed ${seed}, stage ${boss(w).stage}, ${boss(w).act}`);
  }
});

test("blind movement and button presses cannot win the level or checkpoint", () => {
  for (const who of ["none", "masher", "holder", "tapper", "circler"]) {
    for (let seed = 1; seed <= 12; seed++) {
      const cfg = setup({ world: "slimelab", seed, losses: seed % 2 ? 0 : 3 });
      assert.notEqual(play(cfg, who, 200).end, "won", `${who} full seed ${seed}`);
      assert.notEqual(play({ ...cfg, from: { wave: 3, bossStage: 1 } }, who, 200).end, "won", `${who} checkpoint seed ${seed}`);
    }
  }
});

test("Gloop's signs use at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(/\s+/).length <= 4, h.line);
});
