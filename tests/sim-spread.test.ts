import assert from "node:assert/strict";
import { test } from "node:test";
import { hyp } from "../src/sim/math.ts";
import { spread } from "../src/sim/units.ts";
import { active, crook, stage, units } from "./help/sim.ts";

const apart = (a: { pos: number[] }, b: { pos: number[] }) => hyp(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);
const settle = (w: ReturnType<typeof stage>) => { for (let i = 0; i < 600; i++) spread(w); };

test("awake crooks drift apart until each can be seen, and those on one spot too", () => {
  const w = stage(0, 12), list = [crook(w, "sneak", 0, -2), crook(w, "sneak", 0, -2), crook(w, "sneak", 0.8, -2), crook(w, "sneak", 0.3, -1.4)];
  settle(w);
  for (const a of list) for (const b of list) if (a !== b) assert.ok(apart(a, b) > 2.3, `${apart(a, b).toFixed(2)} m`);
});

test("the played hero is never pushed: the others make room for him, one after the other", () => {
  const w = stage(0, 6), a = active(w), pals = units(w).filter((u) => u !== a);
  pals.forEach((u, i) => { u.pos[0] = 0.2 * (i + 1); u.pos[2] = 6; });
  settle(w);
  assert.deepEqual([a.pos[0], a.pos[2]], [0, 6]);
  for (const u of pals) assert.ok(apart(a, u) > 1.8, `${apart(a, u).toFixed(2)} m`);
  for (const u of pals) for (const v of pals) if (u !== v) assert.ok(apart(u, v) > 1, `${apart(u, v).toFixed(2)} m`);
});

test("whoever is carried, flies or sits in jail pushes nobody and is not pushed", () => {
  for (const act of ["carried", "flying", "jailed", "catchAndSlam"] as const) {
    const w = stage(0, 12), a = crook(w, "sneak", 0, -2), b = crook(w, "sneak", 0.3, -2);
    for (const [held, free] of [[a, b], [b, a]]) {
      held.act = act; free.act = "idle";
      const was = [held.pos[0], held.pos[2], free.pos[0], free.pos[2]];
      settle(w);
      assert.deepEqual([held.pos[0], held.pos[2], free.pos[0], free.pos[2]], was, act);
    }
  }
});
