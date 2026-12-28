import assert from "node:assert/strict";
import { test } from "node:test";
import { inShadow, wayOf } from "../src/sim/bosses/quasar.ts";
import { LANE, ORBITS, PARK, PUSH, behind, orbitPlace, wayHome, type Planet } from "../src/sim/bosses/quasar-planets.ts";
import { covers } from "../src/sim/danger.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { RING, orbits } from "../src/sim/levels/orbits.ts";
import { wrap } from "../src/sim/math.ts";
import { LIGHT } from "../src/sim/powers/quasar.ts";
import type { World } from "../src/sim/world.ts";
import { active, crook, input, put, run, setup, stage, units, type Log } from "./help/sim.ts";

const V = (): [number, number, number] => [0, 0, 0];
const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "orbits", pals: 5, from: { wave: 4, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const said = (l: Log) => l.all.flatMap(({ e }) => (e.type === "boss" ? [e.what] : []));
const planet = (w: World, i: number) => (w.state.boss ? w.state.boss.parts![i] : w.state.idea!.parts[0]) as Planet;
const calm = (w: World) => { const b = w.state.boss!; if (b.act === "shine") b.t = Math.min(b.t, 1); };
/** The way along its orbit that leads into the cup, as the stick. */
function along(x: Record<string, number>, i: number, way = wayHome(x, i, x.cup)): [number, number] {
  const h = x[`a${i}`] + (way * Math.PI) / 2;
  return [Math.sin(h), Math.cos(h)];
}
/** Behind it, and then only on and on until it is home. He keeps basking in this time. */
function rollHome(w: World, i: number): Log {
  const b = w.state.boss!, at = behind(b.x, i, b.x.cup, V());
  put(active(w), at[0], at[2]);
  const l = run(w, 9, () => (calm(w), { move: along(b.x, i) }), () => planet(w, i).act === "home");
  assert.equal(planet(w, i).act, "home", `planet ${i}, ${said(l)}`);
  return l;
}
function allHome(w: World): Log {
  const b = w.state.boss!;
  let last!: Log;
  for (let i = 0; i < b.x.need; i++) if (planet(w, i).act !== "home") last = rollHome(w, i);
  return last;
}
const shootFrom = (w: World, x: number, z: number, h: number, until: () => boolean) => {
  Object.assign(put(active(w), x, z), { heading: h });
  return run(w, 4, (t) => ({ action: t % 1.4 < 0.05 }), until);
};

test("the waves: 16 to 30 bad guys, never more than eight at once", () => {
  const waves = orbits[0].waves;
  assert.ok(waves.flat().length >= 16 && waves.flat().length <= 30, `${waves.flat().length}`);
  assert.ok(waves.every((v) => v.length <= 8));
});

test("walking against a planet from behind rolls it round its orbit into the cup, without steering round the bend", () => {
  const w = start(1), b = w.state.boss!, p = planet(w, 1);
  const at = behind(b.x, 1, b.x.cup, V()), h0 = Math.atan2(...along(b.x, 1));
  put(active(w), at[0], at[2]);
  // The stick stays where it was, as a finger does, and is only moved on every half a second.
  let stick = h0;
  const l = run(w, 9, (t) => {
    calm(w);
    if (Math.round(t * 60) % 30 === 0) stick = Math.atan2(...along(b.x, 1));
    assert.ok(Math.abs(Math.hypot(p.pos[0] - PARK.x, p.pos[2] - PARK.z) - ORBITS[1].r) < 0.01);
    return { move: [Math.sin(stick), Math.cos(stick)] };
  }, () => p.act === "home");
  assert.deepEqual(said(l).filter((x) => x === "roll" || x === "home"), ["roll", "home"]);
  const cup = orbitPlace(1, b.x.cup, V());
  assert.ok(Math.hypot(p.pos[0] - cup[0], p.pos[2] - cup[2]) < 0.4);
});

test("a ball does not move a planet home, and does nothing to him in the light", () => {
  const w = start(1), b = w.state.boss!;
  const l = shootFrom(w, PARK.x, 5, 0, () => { calm(w); return false; });
  assert.ok(said(l).includes("pat") || said(l).includes("clink"), said(l).join());
  assert.equal(b.stage, 1);
  assert.equal(b.x.homes, 0);
});

test("all planets home: the sun goes out, and only then a kick counts", () => {
  const w = start(1), b = w.state.boss!;
  const l = allHome(w);
  assert.ok(said(l).includes("dark"));
  assert.equal(b.act, "woozy");
  assert.equal(w.state.warnings.length, 0);
  run(w, 1);
  assert.ok(b.x.dark > 0.95);
  const h = shootFrom(w, PARK.x, 4, 0, () => b.act === "pop");
  assert.ok(said(h).includes("pop"));
  assert.equal(b.stage, 2);
  run(w, 3, {}, () => b.act === "shine");
  // The lane has turned, and all three lie outside their cups.
  assert.equal(b.x.need, 3);
  for (let i = 0; i < 3; i++) {
    assert.equal(planet(w, i).act, "loose");
    assert.ok(Math.abs(wrap(b.x[`a${i}`] - b.x.cup)) > 0.8, `planet ${i}`);
  }
});

test("nobody kicks: one planet rolls out again, the others stay", () => {
  const w = start(2), b = w.state.boss!;
  allHome(w);
  put(active(w), 0, 14);
  const l = run(w, 20, {}, () => b.act === "shine");
  assert.ok(said(l).includes("wake"));
  assert.equal(b.x.homes, 2);
  assert.equal([0, 1, 2].filter((i) => planet(w, i).act !== "home").length, 1);
});

test("the beam: a long warning, it turns slowly, and behind a planet there is shadow", () => {
  const w = start(1), b = w.state.boss!, p = planet(w, 1);
  const a = active(w);
  const off = () => { const h = b.x.a1; put(a, PARK.x + Math.sin(h) * (ORBITS[1].r + 2.2), PARK.z - Math.cos(h) * (ORBITS[1].r + 2.2)); };
  off();
  run(w, 12, () => (off(), {}), () => b.act === "aim");
  assert.ok(b.dur >= 1.2);
  assert.ok(inShadow(b, a.pos));
  let met = false;
  run(w, 5, () => (off(), {}), () => { const d = w.state.warnings.find((x) => x.id === b.x.m0); met ||= !!d && b.act === "beam" && covers(d, a.pos[0], a.pos[2]); return b.act === "shine"; });
  assert.ok(met, "the beam went over him");
  assert.equal(a.act, "idle");
  assert.equal(p.act, "loose");
  // In the open it hits.
  const open = () => put(a, PARK.x + Math.sin(b.x.a1 + 1.6) * 6, PARK.z - Math.cos(b.x.a1 + 1.6) * 6);
  const l = run(w, 14, () => (open(), {}), () => a.act === "turned" || a.act === "squashed" || w.state.active !== a.id);
  assert.ok(l.all.some(({ e }) => e.type === "squashed" || e.type === "turned"), Object.keys(l).join());
});

test("whoever steps aside in time is safe on either side, near him and far out", () => {
  for (const side of [1, -1]) for (const far of [3.5, 8, 15]) {
    const w = start(1), b = w.state.boss!, a = active(w);
    const at = (x: number) => put(a, x, PARK.z + far);
    run(w, 12, () => (at(0), {}), () => b.act === "aim");
    const l = run(w, 6, () => (at(b.act === "aim" && b.t < 0.9 ? 0 : side * 1.9), {}), () => b.act === "shine");
    assert.ok(!l.all.some(({ e }) => e.type === "squashed" && e.unit === a.id), `${side}, ${far} m`);
  }
});

test("round 2 has two beams, and never more than one attack of his at a time", () => {
  const w = start(2), b = w.state.boss!;
  run(w, 14, {}, () => b.act === "aim");
  assert.equal(w.state.warnings.length, 2);
  assert.ok(w.state.warnings.every((d) => d.dur >= 1.2));
});

test("round 3: once a comet knocks a planet out of its cup, after a long warning", () => {
  const w = start(3), b = w.state.boss!;
  rollHome(w, 0);
  const l = rollHome(w, 1);
  assert.ok(said(l).includes("comet"));
  const d = w.state.warnings.find((x) => x.id === b.x.m2)!;
  assert.ok(d.dur >= 1.8);
  put(active(w), 0, 13);
  const c = run(w, 4, () => (calm(w), {}), () => b.parts![3].act === "none");
  assert.ok(said(c).includes("crash") && said(c).includes("out"));
  assert.equal(b.x.homes, 1);
  run(w, 1.5, () => (calm(w), {}));
  for (let i = 0; i < 3; i++) if (planet(w, i).act !== "home") assert.ok(!said(rollHome(w, i)).includes("comet"));
  assert.equal(b.act, "dizzy");
  put(active(w), b.pos[0], b.pos[2] + 1);
  run(w, 0.5, (t) => ({ grab: t < 0.1 }));
  assert.equal(active(w).carries, -1);
  run(w, 8, { grab: true }, () => w.state.aim?.lock === "jail");
  run(w, 6, {}, () => w.state.phase === "won");
  assert.equal(w.state.phase, "won");
});

test("the show does his trick once, is harmless, and leaves nothing behind", () => {
  const w = createWorld(setup({ world: "orbits", pals: 5, from: { wave: 4, bossStage: 1 } }));
  const seen: string[] = [];
  let t = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    t += 1 / 60;
    for (const e of w.state.events) if (e.type === "boss") seen.push(e.what);
    assert.equal(w.state.warnings.length, 0);
  }
  for (const what of ["whistle", "home", "dark", "light"]) assert.ok(seen.includes(what), what);
  assert.ok(t < 9, `${t}`);
  const b = w.state.boss!;
  assert.deepEqual([b.x.homes, b.x.dark < 0.05, planet(w, 0).act, planet(w, 1).act, planet(w, 2).act], [0, true, "loose", "loose", "away"]);
});

test("the sign: behind the planet, then on ahead along the short way, also with a thumb on either side of it", () => {
  for (const bossStage of [1, 2, 3] as const) for (const i of bossStage === 1 ? [0, 1] : [0, 1, 2]) {
    const w = start(bossStage), b = w.state.boss!, p = planet(w, i), way = wayOf(b, i);
    const here = (side: number, off = 0.1) => { const a = b.x[`a${i}`] + (side * (ORBITS[i].ball + 0.45 + off)) / ORBITS[i].r; const at = orbitPlace(i, a, V()); put(active(w), at[0], at[2]); };
    // On the wrong side the sign leads him to the right one.
    here(way);
    run(w, 0.1, () => (calm(w), here(way), {}));
    assert.equal(b.x.pick, i);
    assert.equal(w.state.hint, PUSH[i], `stage ${bossStage}, planet ${i}`);
    const at = [...w.state.hintAt!], ahead = [Math.cos(b.x[`a${i}`]) * way, Math.sin(b.x[`a${i}`]) * way];
    assert.ok((at[0] - p.pos[0]) * ahead[0] + (at[2] - p.pos[2]) * ahead[1] < -0.5);
    run(w, 0.1, () => (calm(w), here(-way), {}));
    assert.equal(w.state.hint, LANE[i]);
    assert.ok((w.state.hintAt![0] - p.pos[0]) * ahead[0] + (w.state.hintAt![2] - p.pos[2]) * ahead[1] > 0.5);
  }
});

test("in vain for a while: the partner rolls one home himself", () => {
  const w = start(1);
  let taught = false;
  const l = run(w, 150, (t) => ({ move: [Math.sin(t * 0.7) * 0.3, Math.cos(t * 0.4) * 0.3] }), () => (taught ||= w.state.events.some((e) => e.type === "boss" && e.what === "teach")) && w.state.boss!.x.homes > 0 || w.state.phase !== "boss");
  assert.ok(taught, said(l).join());
  assert.ok(w.state.boss!.x.homes > 0);
});

test("whoever only hammers the button never gets it dark", () => {
  const w = start(1);
  put(active(w), 0, 5).heading = 0;
  const l = run(w, 60, (t) => ({ action: Math.round(t * 60) % 12 < 2 }), () => w.state.phase !== "boss");
  assert.equal(w.state.boss!.stage, 1);
  assert.ok(!said(l).includes("pop"));
});

test("in the waves a planet bowls over a crook in its way, and rings at its cup", () => {
  const w = stage(0, 6, { world: "orbits" }), s = w.state.idea!, p = planet(w, 1);
  const way = wayHome(s.x, 1, s.x.cup), on = orbitPlace(1, s.x.a1 + way * 0.7, V());
  const u = crook(w, "sneak", on[0], on[2]);
  const at = behind(s.x, 1, s.x.cup, V());
  put(active(w), at[0], at[2]);
  const l = run(w, 9, () => ({ move: along(s.x, 1) }), () => p.act === "home");
  assert.ok(said(l).includes("bowl") && said(l).includes("chime"), said(l).join());
  assert.equal(u.act, "dizzy");
  assert.equal(s.x.done, 1);
  const out = run(w, RING.rest + 1, {}, () => p.act === "out");
  assert.ok(said(out).includes("out"));
  // It rolls away slowly by itself: that hurts nobody.
  assert.equal(active(w).act, "idle");
});

test("his power: a light that turns once around him, for up to four crooks near him", () => {
  const w = stage(0, 6, { team: ["quasar", "lamine", "sprinkle"], joined: ["quasar"] } as object);
  assert.equal(active(w).kind, "quasar");
  const near = [0, 1, 2, 3, 4].map((i) => crook(w, "sneak", Math.sin(i * 1.25) * 3, 6 - Math.cos(i * 1.25) * 3)), far = crook(w, "sneak", 0, 6 - LIGHT.r - 1.5);
  run(w, 1.3, (t) => ({ action: t < 0.05 }));
  assert.equal(near.filter((u) => u.act === "dizzy").length, LIGHT.many);
  assert.notEqual(far.act, "dizzy");
  assert.equal(units(w).filter((u) => u.side === "hero" && u.act === "dizzy").length, 0);
});
