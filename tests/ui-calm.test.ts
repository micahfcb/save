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

import { keepOf } from "../src/ui/hud/keep.ts";
test("the active chess pieces stay clear of signs, spent fountains and hidden dots do not reserve space", () => {
  const state=s("rook","think","rook-line",{pos:[0,0,0],parts:[
    {id:"fountain-a",act:"ready",pos:[3,0,0]},
    {id:"fountain-b",act:"spent",pos:[6,0,0]},
    {id:"dot-1",act:"path",pos:[9,0,0]},
    {id:"dot-2",act:"off",pos:[12,0,0]},
  ]});
  const project=([x,y]:V3)=>({x:x*10,y:100-y*10,seen:true});
  assert.deepEqual(keepOf(state,project).map(b=>(b.left+b.right)/2),[0,30,90]);
  assert.deepEqual(keepOf({...state,phase:"wave"},project),[]);
});
