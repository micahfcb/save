import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { mirrors } from "../src/sim/levels/mirrors.ts";
import { TWIN } from "../src/sim/powers/copycat.ts";
import { active, setAct, units, type World } from "../src/sim/world.ts";
import { copycat as signs } from "../src/ui/bosses/copycat.ts";
import { crook, input, put, run, setup, stage } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3 | 4, more: object = {}) => {
  const w = createWorld(setup({ world: "mirrors", pals: 5, from: { wave: 3, bossStage: bossStage as 1 }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
const until = (w: World, act: string, most = 20) => {
  run(w, most, {}, () => w.state.boss!.act === act);
  assert.equal(w.state.boss!.act, act);
  return w.state.boss!;
};
/** Puts the hero where he has to stand, until the cat is in the pie. */
function lead(w: World): void {
  const b = until(w, "copy");
  run(w, 8, () => { put(active(w), b.x.gox, b.x.goz); return input(); }, () => b.act === "cream");
  assert.equal(b.act, "cream");
}
function kickHim(w: World): void {
  const b = w.state.boss!;
  const h = b.x.turn;
  put(active(w), b.pos[0] - Math.sin(h) * 4, b.pos[2] + Math.cos(h) * 4).heading = h;
  run(w, 4, (t) => ({ action: t > 0.4 && t < 0.5, camera: h }), () => b.act !== "cream");
}

test("the waves: 22 bad guys, and whoever of them runs through a pie is dizzy", () => {
  assert.equal(mirrors[0].waves.flat().length, 22);
  const w = createWorld(setup({ world: "mirrors" }));
  while (w.state.phase !== "wave") step(w, input());
  const all = units(w).filter((u) => u.side === "crook");
  assert.ok(all.every((u) => u.act !== "dizzy"));
  const p = w.state.idea!.parts![0];
  run(w, 1.5);
  put(all[0], p.pos[0], p.pos[2]);
  run(w, 0.05);
  assert.equal(all[0].act, "dizzy");
  assert.equal(p.act, "splat");
  // A hero flies over it.
  const q = w.state.idea!.parts![1];
  put(active(w), q.pos[0], q.pos[2]);
  for (const u of all) put(u, 19, 14);
  run(w, 0.2);
  assert.equal(q.act, "sit");
});

test("the show is harmless, short, and he steps into the pie in it", () => {
  const w = createWorld(setup({ world: "mirrors", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let long = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") long += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.ok(["copy", "cream", "clean"].every((a) => seen.has(a)));
  assert.ok(long < 6, `${long}`);
  assert.deepEqual([w.state.boss!.x.demo, w.state.boss!.x.left], [0, 4]);
});

test("he is the mirror image of the hero, and from the third time on the wrong way round", () => {
  for (const [n, sign] of [[1, 1], [3, -1]] as const) {
    const w = start(n);
    const b = until(w, "copy");
    const h = b.x.turn;
    const at = (side: number, deep: number) => put(active(w), b.x.midx + Math.cos(h) * side - Math.sin(h) * deep, b.x.midz + Math.sin(h) * side + Math.cos(h) * deep);
    // Where no pie is in his way.
    const side = Math.sign(b.x.side || 1) * -4 * sign;
    b.parts![0].act = "none";
    run(w, 1.5, () => { at(side, 3); return input(); });
    const dx = b.pos[0] - b.x.midx;
    const dz = b.pos[2] - b.x.midz;
    assert.ok(Math.abs(dx * Math.cos(h) + dz * Math.sin(h) - side * sign) < 0.2);
    assert.ok(Math.abs(dx * Math.sin(h) - dz * Math.cos(h) - 3) < 0.2);
  }
});

test("four times into the pie without any kick, then he is dizzy and can be lifted", () => {
  const w = start(1);
  const b = w.state.boss!;
  for (const [left, roll, other] of [[4, 0, 0], [3, 3.6, 0], [2, 0, 1], [1, 3.6, 1]]) {
    until(w, "copy");
    assert.deepEqual([b.x.left, b.x.roll, b.x.other], [left, roll, other]);
    lead(w);
    assert.equal(b.x.left, left);
    assert.notEqual(w.state.hint, "creamed");
    until(w, "ouch", 1.1);
    assert.equal(b.act, "ouch");
    assert.equal(b.x.left, left - 1);
  }
  until(w, "dizzy", 4);
});

test("a ball bounces off the glass and does nothing", () => {
  const w = start(1);
  const b = until(w, "copy");
  const h = b.x.turn;
  let clinks = 0;
  run(w, 5, (t) => { if (t < 0.02) put(active(w), b.x.midx - Math.sin(h) * 4, b.x.midz + Math.cos(h) * 4).heading = h; clinks += w.state.events.filter((e) => e.type === "boss" && e.what === "clink").length; return { action: Math.floor(t * 4) % 4 === 0, camera: h }; });
  assert.ok(clinks > 0);
  assert.equal(b.x.left, 4);
});

test("a kick during a slip never takes a second accessory", () => {
  const w = start(1);
  lead(w);
  kickHim(w);
  const b = until(w, "copy", 6);
  assert.equal(b.x.left, 3);
  assert.equal(b.stage, 2);
});

test("whoever waits is helped: footprints shine where he has to stand", () => {
  const w = start(1);
  const b = until(w, "copy");
  assert.match(w.state.hint!, /^lead(left)?$/);
  // Beside the beams.
  let t = 0;
  while (!b.x.clue && t < 40) {
    active(w).act = "idle";
    run(w, 0.1);
    t += 0.1;
  }
  assert.ok(t > 9 && t < 20, `${t}`);
  until(w, "copy");
  run(w, 0.1);
  assert.equal(w.state.hint, "stand");
});

test("the beam gives a fair warning", () => {
  const w = start(1);
  const b = until(w, "shine", 12);
  assert.equal(w.state.warnings.length, 1);
  assert.ok(w.state.warnings[0].dur >= 1.2);
  assert.equal(b.x.left, 4);
});

test("every hint of his has words of at most four, and a tip for each loss", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
  assert.ok(signs.tips!.copycat.length >= 2);
});

test("his power: the twin runs over a lid and from one to the next, but to four at most", () => {
  const w = stage(0, 6, { world: "mirrors", team: ["copycat", "lamine", "sprinkle"] });
  assert.equal(active(w).kind, "copycat");
  const all = [[0, 1], [-1.6, 0], [1.6, 0], [-1, -2], [1, -2]].map(([x, z]) => crook(w, "shield", x, z));
  for (const c of all) setAct(c, "rest", 99);
  w.state.left = all.length;
  // The pies of the level are far away.
  for (const p of w.state.idea!.parts!) p.pos[2] = -18;
  run(w, 0.4);
  assert.equal(w.state.button, "power");
  run(w, 4, (t) => ({ action: t < 0.1 }), () => all.filter((c) => c.act === "dizzy").length === TWIN.many && !w.state.powers?.length);
  assert.equal(all.filter((c) => c.act === "dizzy").length, TWIN.many);
});

test("the sign shows the pie on the side where it lies, in each stage", () => {
  for (const at of [1, 2, 3, 4] as const) for (let seed = 1; seed <= 6; seed++) {
    const w = start(at, { seed });
    const b = until(w, "copy");
    run(w, 6, (t) => {
      put(active(w), b.x.gox, b.x.goz + Math.sin(t * 2) * 6);
      const h = b.x.turn, p = b.parts![0].pos, side = (p[0] - b.pos[0]) * Math.cos(h) + (p[2] - b.pos[2]) * Math.sin(h);
      if (t > 0.1 && b.act === "copy" && Math.abs(side) > 1.5) assert.equal(w.state.hint?.endsWith("left"), side < 0, `${at} ${seed} ${side}`);
      return input();
    }, () => b.act !== "copy");
  }
});

test("whoever holds the stick against the pane is never pulled through it", () => {
  for (const s of [1, 2, 3, 4] as const) for (let seed = 1; seed <= 8; seed++) {
    const w = start(s, { seed }), b = w.state.boss!;
    /** How far he is behind the glass. */
    const behind = () => { const p = active(w).pos; return (p[0] - b.x.midx) * Math.sin(b.x.turn) - (p[2] - b.x.midz) * Math.cos(b.x.turn); };
    let was = "", glass = 0, most = -9;
    run(w, 20, () => {
      const up = b.act === "copy" || b.act === "shine";
      if (up && was === "up") { glass++; most = Math.max(most, behind()); assert.ok(behind() < 0, `stage ${s}, seed ${seed}, ${w.state.time.toFixed(1)} s: ${behind().toFixed(2)} m`); }
      was = up ? "up" : "";
      return { move: [0, 1], camera: b.x.turn };
    });
    assert.ok(glass > 60 * 8 && most > -1.2, `he really stands at the pane: ${glass} steps, ${most.toFixed(2)} m`);
  }
});

test("the reverse mirror rewards matching the moving footprints, not crossing them for an instant", () => {
  const w = start(4);
  const b = until(w, "copy");
  const follow = () => { put(active(w), b.x.gox, b.x.goz); return input(); };
  run(w, .25, follow);
  assert.ok(b.x.match > 0 && b.x.match < 1);
  assert.equal(b.act, "copy");
  run(w, .08, () => { put(active(w), b.x.midx - Math.sin(b.x.turn) * 9, b.x.midz + Math.cos(b.x.turn) * 9); return input(); });
  assert.equal(b.x.match, 0);
  lead(w);
  until(w, "dizzy", 4);
  assert.equal(b.x.left, 0);
});
