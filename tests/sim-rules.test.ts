import assert from "node:assert/strict";
import { test } from "node:test";
import { STEP, type Input } from "../src/contract.ts";
import { createGame, createWorld, step } from "../src/sim/index.ts";
import { inSight } from "../src/sim/crooks/visit.ts";
import { PLAYERS } from "../src/sim/players/index.ts";
import { createCamera } from "../src/sim/players/run.ts";
import { hitHero, turnHero } from "../src/sim/caught.ts";
import { HERO, SPIN } from "../src/sim/tuning.ts";
import { setAct, type World } from "../src/sim/world.ts";
import { active, crook, has, input, put, run, setup, stage, units } from "./help/sim.ts";

test("the hero answers in the next step, is fast at once, and stops promptly", () => {
  const w = stage(0, 10);
  step(w, input({ move: [0, 1] }));
  assert.ok(active(w).pos[2] < 10, "moves in the first step");
  run(w, 0.15, { move: [0, 1] });
  assert.ok(Math.abs(active(w).vel[2] + HERO.speed) < 0.1, "full speed after 0.17 s");
  const z = active(w).pos[2];
  run(w, 0.15);
  assert.equal(active(w).vel[2], 0);
  assert.ok(z - active(w).pos[2] < 0.6, "stops within 0.6 m");
});

test("the stick is relative to the camera", () => {
  const w = stage(0, 10);
  run(w, 0.3, { move: [0, 1], camera: Math.PI / 2 });
  assert.ok(active(w).pos[0] > 1 && Math.abs(active(w).pos[2] - 10) < 0.01, "away from a camera that looks east is east");
});

test("he slides along a house and never enters anything", () => {
  const w = stage(0, 10);
  // Obliquely into the fountain, the walls, and the edge.
  for (let h = 0; h < 6.2; h += 0.37) {
    put(active(w), 0, 5);
    run(w, 6, { move: [Math.sin(h), Math.cos(h)] });
    const p = active(w).pos;
    assert.ok(Math.hypot(p[0], p[2]) <= 22 - HERO.r + 1e-6);
    assert.ok(Math.hypot(p[0], p[2] + 1) >= 2.2 + HERO.r - 1e-6, "not in the fountain");
    assert.ok(!(Math.abs(p[0]) < 4.4 && p[2] < -14), "not in the jail");
  }
  put(active(w), 0.6, 5);
  run(w, 2, { move: [0, 1] });
  assert.ok(active(w).pos[2] < -4, "a frontal push leads round the fountain");
});

test("a kick makes a crook dizzy, and the ball comes back sooner than after a miss", () => {
  const w = stage(0, 8);
  const c = crook(w, "sneak", 0, 2);
  const hit = run(w, 3, (t) => ({ action: t < 0.1 }));
  assert.equal(c.act, "dizzy");
  const back = (l: typeof hit) => l.all.find((x) => x.e.type === "ballBack")!.t - l.all.find((x) => x.e.type === "kick")!.t;
  const m = stage(0, 8);
  const miss = run(m, 4, (t) => ({ action: t < 0.1, camera: 0 }));
  assert.ok(back(hit) + 0.5 < back(miss));
});

test("the marked target is the one whom the kick hits", () => {
  let tried = 0;
  let hit = 0;
  for (let i = 0; i < 200; i++) {
    const w = stage(-4, 12, { seed: i });
    const c = crook(w, "dasher", -4 + Math.sin(i * 1.7) * 3, 12 - 4 - (i % 6));
    run(w, 0.05);
    if (w.state.target !== c.id) continue;
    tried++;
    const l = run(w, 1.2, (t) => ({ action: t < 0.1 }));
    if (has(l, "ballHit")) hit++;
  }
  // A dasher may start a new dash after the kick. That is his whole trick.
  assert.ok(tried > 30 && hit / tried > 0.8, `${hit} of ${tried} hit`);
});

test("one kick knocks a whole row over", () => {
  const w = stage(-4, 12);
  for (const z of [8, 6.5, 5]) crook(w, "sneak", -4, z);
  const l = run(w, 1, (t) => ({ action: t < 0.1 }));
  assert.equal(l.ballHit, 3);
  assert.equal(l.all.filter((x) => x.e.type === "ballHit").at(-1)!.e.type === "ballHit" && (l.all.filter((x) => x.e.type === "ballHit").at(-1)!.e as { row: number }).row, 3);
});

test("a lid stops the ball from the front, says so, and not from behind", () => {
  const w = stage(-4, 12);
  const c = crook(w, "shield", -4, 7);
  const l = run(w, 0.8, (t) => ({ action: t < 0.1 }));
  assert.ok(l.all.some((x) => x.e.type === "ballBlocked" && x.e.why === "shield"));
  assert.notEqual(c.act, "dizzy");
  const b = stage(-4, 12);
  const d = crook(b, "shield", -4, 7);
  d.heading = 0;
  run(b, 0.5, (t) => ({ action: t < 0.1 }));
  assert.equal(d.act, "dizzy");
});

test("he can be outrun: circling a lid opens his back", () => {
  const w = stage(-4, 10);
  const c = crook(w, "shield", -4, 7);
  let open = -1;
  run(w, 5, (t) => {
    const a = active(w);
    const x = a.pos[0] - c.pos[0];
    const z = a.pos[2] - c.pos[2];
    const d = Math.hypot(x, z);
    const off = Math.abs(Math.atan2(Math.sin(Math.atan2(x, -z) - c.heading), Math.cos(Math.atan2(x, -z) - c.heading)));
    if (off > 1.5 && open < 0) open = t;
    return { move: [-z / d - (x / d) * (d - 2.8), -(x / d - (z / d) * (d - 2.8))] };
  });
  assert.ok(open > 0 && open < 3, `open after ${open}`);
});

test("a sprinkle bomb traps two crooks, and the patch catches a third", () => {
  const w = stage(-4, 10);
  run(w, 0.3, (t) => ({ swap: t < 0.1 }));
  put(active(w), -4, 10);
  active(w).heading = 0;
  crook(w, "sneak", -4.6, 6);
  crook(w, "shield", -3.4, 6);
  const l = run(w, 0.7, (t) => ({ action: t < 0.1 }));
  assert.equal((l.all.find((x) => x.e.type === "bombBurst")!.e as { caught: number }).caught, 2);
  const late = crook(w, "sneak", w.state.patches[0].pos[0], w.state.patches[0].pos[2]);
  run(w, 0.1);
  assert.equal(late.act, "stuck");
  assert.equal(w.state.button, "bomb");
});

/** Lifts a crook who lies before the hero. */
function lift(x: number, z: number) {
  const w = stage(x, z);
  const c = crook(w, "sneak", x, z - 1, "dizzy");
  run(w, 0.05);
  assert.equal(w.state.button, "grab");
  run(w, 0.45, (t) => ({ action: t < 0.1 }));
  assert.equal(c.act, "carried");
  assert.equal(active(w).carries, c.id);
  assert.equal(w.state.button, "toss");
  return { w, c };
}

test("kick, dizzy, grab, spin, let go when it lights up, jail: one star", () => {
  const { w, c } = lift(2, 4);
  const l = run(w, 6, (_t, w) => ({ action: w.state.aim?.lock !== "jail" && c.act === "carried" }), () => c.act === "jailed");
  assert.equal(c.act, "jailed");
  const e = l.all.find((x) => x.e.type === "jailed")!.e as { route: string; stars: number };
  assert.equal(e.route, "jail");
  assert.equal(e.stars, 1);
  assert.equal(w.state.left, 0);
});

test("one turn takes 1.7 s, and slows down only while the line is lit", () => {
  const { w } = lift(2, 4);
  const a = active(w);
  run(w, 0.1, { action: true });
  const h = a.heading;
  run(w, 0.25, { action: true });
  assert.ok(Math.abs(((a.heading - h + 7) % (2 * Math.PI)) - ((0.25 / 1.7) * 2 * Math.PI + 7) % (2 * Math.PI)) < 0.02);
  let lit = 0;
  run(w, 6, () => {
    if (w.state.aim?.lock) lit += STEP;
    return { action: true };
  }, () => w.spin.turned > 2 * Math.PI);
  assert.ok(lit > 0.5, `lit for ${lit.toFixed(2)} s in one turn`);
  assert.ok(SPIN.litRate < 0.5);
});

test("short presses only plop him down, and he runs off", () => {
  const { w, c } = lift(2, 4);
  const l = run(w, 1.4, (t) => ({ action: t < 0.3 }));
  assert.ok(l.all.some((x) => x.e.type === "toss" && x.e.route === "weak"));
  assert.ok(has(l, "plop"));
  assert.equal(c.act, "flee");
  assert.ok(Math.hypot(c.pos[0] - 2, c.pos[2] - 4) < 9);
});

test("a second quick tap while he lifts does not drop the crook", () => {
  const w = stage(2, 4);
  const c = crook(w, "sneak", 2, 3, "dizzy");
  run(w, 0.05);
  run(w, 1, (t) => ({ action: t < 0.06 || (t > 0.12 && t < 0.18) }));
  assert.equal(c.act, "carried");
});

test("a press keeps the meaning that it had when the finger came down", () => {
  // The finger is down as Kick while a dizzy crook comes into reach: nothing is grabbed until a fresh press.
  const w = stage(-4, 12);
  const c = crook(w, "sneak", -4, 5, "dizzy");
  w.state.ball.state = "returning";
  w.kick.dur = 9;
  const l = run(w, 1.5, { action: true, move: [0, 1] });
  assert.ok(!has(l, "grab"));
  put(active(w), -4, 6);
  run(w, 0.05);
  assert.equal(w.state.button, "grab");
  run(w, 0.4, (t) => ({ action: t < 0.1 }));
  assert.equal(c.act, "carried");
});

test("an early press is remembered for 150 ms, and a refused one says why", () => {
  const w = stage(-4, 12);
  w.state.ball.state = "returning";
  w.kick.dur = 1;
  w.kick.t = 0.9;
  assert.ok(has(run(w, 0.3, (t) => ({ action: t < 0.03 })), "kick"));
  const l = run(w, 0.4, (t) => ({ action: t < 0.03 }));
  assert.ok(l.all.some((x) => x.e.type === "refused" && x.e.why === "ball"));
  const c = lift(2, 4);
  assert.ok(run(c.w, 0.1, { swap: true }).all.some((x) => x.e.type === "refused" && x.e.why === "hands"));
});

test("thrown at another crook: both go dizzy", () => {
  const { w, c } = lift(2, 8);
  const other = crook(w, "shield", 2, 3);
  // Straight behind the hero there is no goal, so the other one stands there.
  put(other, 2, 14);
  let h = 0;
  run(w, 8, () => {
    put(other, 2, 14);
    h = active(w).heading;
    const south = Math.abs(Math.abs(h) - Math.PI) < 0.1;
    return { action: !(w.state.aim && w.state.aim.power >= 1 && south) && c.act === "carried" };
  }, () => other.act === "dizzy");
  assert.equal(other.act, "dizzy");
  assert.equal(c.act, "dizzy");
});

test("on the way to the jail he sweeps dizzy crooks along", () => {
  const { w, c } = lift(3, 6);
  const more = [crook(w, "sneak", 2.1, 0, "dizzy"), crook(w, "sneak", 1.2, -6, "dizzy")];
  w.state.left = 3;
  run(w, 6, () => ({ action: w.state.aim?.lock !== "jail" && c.act === "carried" }), () => w.state.left === 0);
  assert.deepEqual(more.map((u) => u.act), ["jailed", "jailed"]);
});

test("swap answers at once, and the partner is the one who was played", () => {
  const w = stage();
  const was = w.state.active;
  const next = w.state.partner;
  const l = run(w, STEP, { swap: true });
  assert.ok(has(l, "swap"));
  assert.equal(w.state.active, next);
  assert.equal(w.state.partner, was);
  const x = active(w).pos[0];
  run(w, 0.2, { move: [1, 0] });
  assert.ok(active(w).pos[0] > x + 0.7, "moves within 0.2 s");
});

test("first hit: flat and cracked. Second hit: a mask, and the player is the next hero", () => {
  const w = stage();
  const me = active(w);
  assert.ok(hitHero(w, me, "sack"));
  assert.equal(me.act, "squashed");
  assert.ok(me.cracked);
  assert.ok(!hitHero(w, me, "sack"), "safe while flat");
  run(w, 1);
  assert.notEqual(me.act, "squashed");
  assert.ok(!hitHero(w, me, "sack"), "and 1.5 s longer");
  run(w, 1.5);
  assert.ok(hitHero(w, me, "sack"));
  assert.equal(me.act, "turned");
  assert.notEqual(w.state.active, me.id);
  assert.equal(active(w).kind, "sprinkle");
  assert.equal(w.byId.get(w.state.partner!)!.kind, "pal", "swap goes to a pal");
});

test("the crack heals", () => {
  const w = stage();
  hitHero(w, active(w), "sack");
  run(w, 20.2);
  assert.equal(active(w).cracked, false);
});

test("a touch frees a turned hero, and he can be played again", () => {
  const w = stage(0, 6);
  const s = w.byId.get(w.state.partner!)!;
  turnHero(w, s);
  assert.notEqual(w.state.partner, s.id);
  put(s, 0, 4.4);
  const l = run(w, 0.5, { move: [0, 1] });
  assert.ok(has(l, "rescued"));
  assert.equal(w.state.partner, s.id);
});

test("only five can be turned. The rest of the crowd pops back", () => {
  const w = stage(0, 6, { pals: 20 });
  assert.equal(w.state.team!.length, 5);
  const p = units(w).find((u) => !u.mind.team)!;
  hitHero(w, p, "sack");
  assert.equal(p.act, "squashed");
  run(w, 1);
  assert.notEqual(p.act, "turned");
});

test("all five turned: lost", () => {
  const w = stage();
  crook(w, "sneak", -10, 11);
  for (const id of w.state.team!) if (id !== w.state.active) turnHero(w, w.byId.get(id)!);
  run(w, 0.1);
  assert.equal(w.state.phase, "wave");
  assert.equal(w.state.partner, null);
  assert.ok(run(w, 0.1, { swap: true }).all.some((x) => x.e.type === "refused" && x.e.why === "partner"));
  turnHero(w, active(w));
  assert.ok(has(run(w, 0.1), "lost"));
  assert.equal(w.state.phase, "lost");
});

/** The last crook of the first wave has just gone to jail. The hero stands before the door. */
function waveOver(round: 1 | 2 | 3 = 1) {
  const w = createWorld(setup({ round, pals: 3 }));
  while (w.state.phase !== "wave") step(w, input());
  const crooks = units(w).filter((u) => u.side === "crook");
  crooks.forEach((u, i) => {
    u.act = "jailed";
    put(u, ((i % 3) - 1) * 1.8, -15.6 - Math.floor(i / 3) * 1.3);
  });
  w.state.jail.inside = crooks.length;
  w.state.left = 0;
  put(active(w), 0.5, -9);
  run(w, 1, {}, () => w.state.sorry !== null);
  return { w, crooks };
}

test("the jailed ones come out together, say sorry and join, all in 2 s, and nobody stands before them", () => {
  for (const round of [1, 2, 3] as const) {
    const { w, crooks } = waveOver(round);
    const heroes = units(w).length - crooks.length;
    const m = w.state.sorry!;
    assert.equal(m.units.length, crooks.length);
    const l = run(w, 1.05);
    assert.equal(l.sorry, crooks.length);
    for (const u of crooks) assert.equal(u.act, "sorry");
    const a = active(w);
    assert.ok(Math.abs(a.pos[0]) > m.w / 2 + 0.5, "the hero went aside");
    const more = run(w, 5, { move: [1, 0] }, () => w.state.phase === "wave");
    assert.ok(Math.abs(more.all.at(-1)!.t + 1.05 - 2.1) < 0.15);
    assert.equal(more.joined, crooks.length);
    assert.equal(w.state.wave, 2);
    assert.equal(w.state.sorry, null);
    assert.equal(units(w).filter((u) => u.side === "hero").length, heroes + crooks.length);
  }
});

test("a press ends that moment, but not the press that threw the last one", () => {
  const { w, crooks } = waveOver();
  run(w, 0.3, (t) => ({ action: t < 0.1 }));
  assert.equal(w.state.phase, "release");
  run(w, 0.2);
  const l = run(w, 0.1, { action: true });
  assert.equal(l.joined, crooks.length);
  assert.equal(w.state.phase, "wave");
  assert.ok(!has(l, "kick"), "it does nothing else");
});

test("at most six pals follow, and the others cheer at the edge, out of the lanes", () => {
  const w = createWorld(setup({ pals: 41 }));
  const count = (role: string) => units(w).filter((u) => u.role === role).length;
  assert.equal(count("helper"), 6);
  assert.equal(count("cheerer"), 35);
  assert.ok(units(w).every((u) => u.kind !== "pal" || !u.mind.team || u.role === "helper"));
  run(w, 12, (t) => ({ move: [Math.sin(t), Math.cos(t * 0.7)] }));
  for (const u of units(w)) if (u.role === "cheerer") assert.ok(Math.hypot(u.pos[0], u.pos[2]) > 17, `${u.pos}`);
  assert.equal(count("helper"), 6);
});

test("it says what turned the last hero", () => {
  const w = stage();
  assert.equal(w.state.turnedBy, null);
  const p = w.byId.get(w.state.team![2])!;
  p.cracked = true;
  hitHero(w, p, "sack");
  assert.equal(w.state.turnedBy, "sack");
});

/** Longest time in the waves in which the player sees no crook. */
function longestUnseen(w: World, hand: () => Input, seconds: number): number {
  const s = w.state;
  let now = 0;
  let most = 0;
  while (s.time < seconds && s.phase !== "boss" && s.phase !== "lost") {
    step(w, hand());
    const a = active(w);
    const seen = s.phase !== "wave" || a.carries !== undefined || w.flights.length > 0 || units(w).some((u) => u.side === "crook" && u.act !== "jailed" && inSight(w, u.pos[0], u.pos[2]));
    now = seen ? 0 : now + 1 / 60;
    most = Math.max(most, now);
  }
  return most;
}
test("whoever plays always sees a crook again within 10 s", () => {
  for (const who of ["beginner", "average"]) {
    for (let seed = 1; seed <= 10; seed++) {
      const w = createWorld(setup({ seed, first: true }));
      const play = PLAYERS[who](seed);
      const camera = createCamera();
      const t = longestUnseen(w, () => play(w.state, camera(w.state)), 90);
      assert.ok(t < 10, `${who}, seed ${seed}: ${t.toFixed(1)} s`);
    }
  }
});
test("whoever only stands there sees one too, also right before the jail", () => {
  for (const wave of [1, 2, 3]) {
    for (const [x, z] of [[0, -9], [0, -10.5], [16, 0], [0, 14]]) {
      for (const camera of [0, Math.PI / 2, Math.PI]) {
        const w = createWorld(setup({ seed: 4, from: { wave } }));
        run(w, 1.3);
        put(active(w), x, z);
        const t = longestUnseen(w, () => input({ camera }), 60);
        assert.ok(t < 15, `wave ${wave}, ${x}, ${z}, camera ${camera.toFixed(1)}: ${t.toFixed(1)} s`);
      }
    }
  }
});
test("a grabber goes round a hero who stands in his way", () => {
  // In the pocket between the fountain and the hero.
  const w = stage(2.94, -2.04);
  const g = crook(w, "grabber", 2.7, -1.3);
  setAct(g, "hunt");
  run(w, 4, {}, () => g.act === "windup");
  assert.equal(g.act, "windup");
});

test("after a loss it starts at the same wave or stage, with the pals who had joined", () => {
  const w = createWorld(setup({ from: { wave: 3 } }));
  assert.equal(units(w).length, 5 + 3 + 5);
  run(w, 1.5);
  assert.equal(w.state.wave, 3);
  assert.equal(w.state.left, 7);
  const b = createWorld(setup({ from: { wave: 3, bossStage: 2 } }));
  run(b, 1.5);
  assert.equal(b.state.phase, "bossIntro");
  assert.equal(b.state.boss!.stage, 2);
  assert.equal(b.state.wave, 3);
});

test("a long time without a catch brings a grabber to the hero, once", () => {
  const w = createWorld(setup());
  run(w, 100);
  assert.equal(units(w).filter((u) => u.kind === "grabber" && u.side === "crook").length, 1);
});

test("hints of the first level: one control after the other, each gone once it was used", () => {
  const w = createWorld(setup({ first: true }));
  run(w, 1.4);
  assert.equal(w.state.hint, "move");
  const c = units(w).find((u) => u.side === "crook")!;
  run(w, 0.6, { move: [0, 1] });
  put(c, active(w).pos[0], active(w).pos[2] - 5);
  active(w).heading = 0;
  run(w, 0.02);
  assert.equal(w.state.hint, "kick");
  run(w, 0.5, (t) => ({ action: t < 0.1 }));
  assert.equal(w.state.hint, "grab");
  put(active(w), c.pos[0], c.pos[2] + 1);
  run(w, 0.4, (t) => ({ action: t > 0.02 && t < 0.1 }));
  assert.equal(w.state.hint, "spin");
  run(w, 5, { action: true }, () => !!w.state.aim?.lock);
  assert.equal(w.state.hint, "letGo");
  const later = createGame(setup());
  for (let i = 0; i < 90; i++) later.step(input());
  assert.equal(later.state.hint, null, "no lesson after the first level");
});
