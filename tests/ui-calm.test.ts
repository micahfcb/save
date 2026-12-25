import assert from "node:assert/strict";
import { test } from "node:test";
import type { GameState, V3 } from "../src/contract.ts";
import { lasting } from "../src/ui/hud/round.ts";

const s = (id: string, act: string, hint: string | null, more: object = {}) => ({ phase: "boss", hint, boss: { id, act, x: {}, parts: [], t: 1, ...more } }) as unknown as GameState;
test("the way round the stick stays the hint while the vacuum sucks", () => {
  const before = { hint: "round" as const, at: [1, 0, 2] as V3 };
  assert.equal(lasting(s("vacuum", "suck", "dodge"), before, [0, 0, 0]), before);
  for (const act of ["tight", "pop", "dizzy", "jailed"]) assert.equal(lasting(s("vacuum", act, "dodge"), before, [0, 0, 0]), null, act);
  assert.equal(lasting(s("vacuum", "suck", null), before, [0, 0, 0]), null); assert.equal(lasting(s("ghost", "swoop", "dodge"), { hint: "lantern", at: [0, 0, 0] }, [0, 0, 0]), null);
});
test("the line to run over is the nearest one that is still open", () => {
  const dot = (x: number, act = "dot") => ({ id: "dot", act, t: 0, slot: 0, from: 0, pos: [x, 0, 0] }), before = { hint: "rub" as const, at: [1, 0, 0] as V3 };
  assert.deepEqual(lasting(s("scribble", "draw", "dodge", { x: { drawn0: 1 }, parts: [dot(1, "gone"), dot(3), dot(9)] }), before, [0, 0, 0]), { hint: "rub", at: [3, 0, 0] });
  assert.equal(lasting(s("scribble", "still", "dodge"), before, [0, 0, 0]), null);
});
