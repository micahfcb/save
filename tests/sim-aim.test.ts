import assert from "node:assert/strict";
import { test } from "node:test";
import { goalsFrom } from "../src/sim/aim.ts";
import { aimWorld } from "../src/sim/carry.ts";
import { createGround, isFree } from "../src/sim/ground.ts";
import { painting } from "../src/worlds/painting.ts";
import { active, crook, run, stage } from "./help/sim.ts";

test("the jail can be reached from most of the square, and nearly every place offers a throw", () => {
  const ground = createGround(painting);
  let all = 0;
  let straight = 0;
  let trick = 0;
  let any = 0;
  for (let x = -21; x <= 21; x++) {
    for (let z = -21; z <= 21; z++) {
      if (!isFree(ground, x, z, 0.55)) continue;
      all++;
      const kinds = new Set<string>();
      for (const side of [-1, 1]) {
        const g = goalsFrom({ ground, throwHelp: 0.24, partner: [side * 6.8, 0, -10.6], hits: () => Infinity }, x, z);
        for (let i = 0; i < g.n; i++) kinds.add(g.list[i].kind);
      }
      if (kinds.has("jail")) straight++;
      if (kinds.has("bounce") || kinds.has("partner")) trick++;
      if (kinds.size) any++;
    }
  }
  assert.ok(straight / all > 0.6, `straight from ${((straight / all) * 100).toFixed(0)}%`);
  assert.ok(trick / all > 0.75, `trick from ${((trick / all) * 100).toFixed(0)}%`);
  // With two fixed places for the partner. In the game he looks for a better one when none of these helps.
  assert.ok(any / all > 0.85, `any from ${((any / all) * 100).toFixed(0)}%`);
});

test("a lit throw always ends in the jail, on the drawn way, from anywhere", () => {
  const ground = createGround(painting);
  let throws = 0;
  const kinds = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const x = Math.sin(i * 2.4) * (2 + (i % 17));
    const z = Math.cos(i * 2.4) * (2 + (i % 17));
    if (!isFree(ground, x, z, 1.2)) continue;
    const w = stage(x, z, { seed: i });
    const c = crook(w, "sneak", x, z - 1, "dizzy");
    run(w, 0.05);
    if (w.state.grabs !== "grab") continue;
    run(w, 0.45, (t) => ({ grab: t < 0.1 }));
    // Sometimes he holds the stick to the partner or to a wall, so that all kinds of goals are tried.
    run(w, 1, { grab: true });
    const list = goalsFrom(aimWorld(w), x, z);
    const h = list.n ? list.list[i % list.n].heading : 0;
    run(w, 0.3, { grab: true, move: [Math.sin(h), Math.cos(h)] });
    if (!w.state.aim?.lock) continue;
    const kind = w.state.aim.lock;
    kinds.add(kind);
    const line = w.state.aim.path.map((p) => [...p]);
    const free = Math.max(...line.slice(1).map((p, k) => Math.hypot(p[0] - line[k][0], p[2] - line[k][2])));
    throws++;
    let off = 0;
    const l = run(w, 4, () => {
      if (c.act === "flying") {
        let near = Infinity;
        for (let k = 1; k < line.length; k++) {
          const dx = line[k][0] - line[k - 1][0];
          const dz = line[k][2] - line[k - 1][2];
          const s = Math.max(0, Math.min(1, ((c.pos[0] - line[k - 1][0]) * dx + (c.pos[2] - line[k - 1][2]) * dz) / (dx * dx + dz * dz)));
          near = Math.min(near, Math.hypot(c.pos[0] - line[k - 1][0] - dx * s, c.pos[2] - line[k - 1][2] - dz * s));
        }
        if (kind !== "partner") off = Math.max(off, near);
      }
      return {};
    });
    const jailed = l.all.find((e) => e.e.type === "jailed");
    assert.ok(jailed, `throw ${i} (${kind}, longest part ${free.toFixed(1)} m) is in the jail`);
    assert.ok(off < 0.5, `throw ${i} leaves the line by ${off.toFixed(2)} m`);
  }
  assert.ok(throws > 25, `${throws} throws`);
  assert.equal(kinds.size, 3, [...kinds].join());
});

test("without the light the line ends where the crook lands", () => {
  const w = stage(9, -18);
  const c = crook(w, "sneak", 9, -17, "dizzy");
  w.state.partner = null;
  run(w, 0.5, (t) => ({ grab: t > 0.05 && t < 0.15 }));
  run(w, 8, { grab: true }, () => w.state.aim !== null && w.state.aim.power >= 1 && !w.state.aim.lock);
  const end = w.state.aim!.path.at(-1)!.slice();
  const l = run(w, 2, {}, () => c.act === "plop");
  assert.equal((l.all.find((e) => e.e.type === "toss")!.e as { route: string }).route, "miss");
  assert.ok(Math.hypot(c.pos[0] - end[0], c.pos[2] - end[2]) < 0.8);
  assert.equal(active(w).carries, undefined);
});
