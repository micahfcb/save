import { test } from "node:test";
import assert from "node:assert/strict";
import type { GameState } from "../src/contract.ts";
import { openLines, useless } from "../src/ui/hud/round.ts";
import { answered, hintLine, tipFor } from "../src/ui/words.ts";

test("the Scribble: the attack rests until he is tangled, and only lines that are drawn and not yet rubbed out count", () => {
  const dot = (slot: number, from: number, t: number) => ({ id: "dot", act: "dot", slot, from, t, pos: [slot, 0, from] }), s = (act: string, more: object = {}) => ({ phase: "boss", button: "kick", target: null, prop: null, boss: { id: "scribble", act, t: 1, x: { left: 2, drawn0: 0.5, drawn1: 0 }, parts: [dot(0, 0.1, 0), dot(0, 0.2, 1), dot(0, 0.9, 0), dot(1, 0.1, 0), { id: "figure", act: "none", t: 0, pos: [0, 0, 0] }], ...more } }) as unknown as GameState;
  assert.ok(useless(s("draw")) && useless(s("stamp"))); assert.ok(!useless(s("tangled")) && !useless(s("dizzy")));
  assert.ok(!useless({ ...s("draw"), target: 7 } as GameState), "a crook is still worth a kick");
  assert.deepEqual(openLines(s("draw")), [[0, 0, 0.1]]); assert.deepEqual(openLines(s("tangled")), []); assert.deepEqual(openLines(s("draw", { x: { demo: 1, drawn0: 1 } })), [], "not in his show");
  assert.equal(hintLine("rub", "kick"), "Run over the lines!"); assert.equal(tipFor("flop", 0).sign, "rub"); assert.deepEqual(answered("rub"), ["Run over the lines!"]);
});
