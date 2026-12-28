/** Moments of the Big Bang for the test page: ?world=bang, then `await shot("one", "name")`. */
import type { Boss, GameState, V3 } from "../../../contract.ts";
import { CARD, LAMPS, SIZE, STARS, TAB } from "../../../sim/bosses/bigbang-places.ts";

type Make = (at: V3, heading: number) => GameState;
function fight(make: Make, at: V3, stage: number, act: string, t: number, dur: number, over: { pos?: V3; size?: number; x?: Record<string, number>; parts?: Record<number, [string, number, number]> } = {}): GameState {
  const s = make(at, 0), all = [...LAMPS, TAB, ...STARS], b: Boss = { id: "bigbang", pos: over.pos ?? [0, 0, -3], vel: [0, 0, 0], heading: Math.PI, stage: stage as Boss["stage"], act, t, dur, size: over.size ?? SIZE.stage[stage - 1], solid: 0, x: { piece: stage, air: 0, rub0: 0, rub1: 0, rub2: 0, grow: stage / 4, ...over.x }, parts: all.map((pos, i) => { const p = over.parts?.[i] ?? ["off", 0, 0]; return { id: `p${i}`, pos: [...pos] as V3, heading: 0, act: p[0], t: p[1], dur: p[2] }; }) };
  s.phase = "boss"; s.boss = b; s.units = s.units.filter((u) => u.side === "hero"); s.units[1].pos = [2.4, 0, at[2] + 0.4]; s.units[2].pos = [-7, 0, 6]; s.units[3].pos = [8.4, 0, 1.6]; return s;
}
export const scenes: Record<string, (make: Make) => GameState> = {
  photo: (make) => fight(make, [0, 0, 11], 3, "pose", 1, 6, { x: { grow: .82, piece: 0 } }),
  waves(make) { const s = make([0, 0, 10], 0); s.idea = { x: { done: 2, wave: 1 }, parts: [{ id: "seed0", pos: [-3.4, 0, 5.6], heading: 0, act: "seed", t: 1, dur: 0 }, { id: "seed1", pos: [4.2, 0, 0.4], heading: 0, act: "bang", t: 0.4, dur: 0.7 }] }; return s; },
  dot: (make) => fight(make, [0, 0, 8], 1, "enter", 0.8, 1.5, { size: SIZE.dot, x: { piece: 0, grow: 0 } }),
  one: (make) => fight(make, [0, 0, 9], 1, "roam", 1, 3, { parts: { 0: ["lit", 2, 15], 1: ["dark", 0, 0] } }),
  oneCaught: (make) => fight(make, [0, 0, 9], 1, "stun", 1, 6, { parts: { 0: ["lit", 2, 15], 1: ["lit", 2, 15] } }),
  two: (make) => fight(make, [0, 0, 9], 2, "pose", 1, 6, { pos: [CARD.x, 0, CARD.z], parts: { 2: ["now", 1, 0] } }),
  twoCaught: (make) => fight(make, [0, 0, 9], 2, "caught", 0.5, 1.3, { pos: [CARD.x, 2.6, CARD.z], parts: { 2: ["up", 1, 0] } }),
  three: (make) => fight(make, [0, 0, 11], 3, "breathe", 1, 1.7, { pos: [1, 0, -3], x: { rub0: 0.5, rub1: 1 }, parts: { 3: ["dark", 0, 0], 4: ["lit", 1, 0], 5: ["dark", 0, 0] } }),
  threeCaught: (make) => fight(make, [0, 0, 11], 3, "stun", 1, 6, { pos: [0, 0, -0.6], parts: { 3: ["lit", 1, 0], 4: ["lit", 1, 0], 5: ["lit", 1, 0] } }),
  huge: (make) => fight(make, [0, 0, 9], 3, "huge", 1, 8, { pos: [0, 0, -0.6], size: 2.6, x: { piece: 0, air: 4, grow: 1 } }),
  end(make) { const s = fight(make, [0, 0, 3], 3, "jailed", 2, 3.2, { pos: [0, 0, -16], size: SIZE.dot, x: { piece: 0, grow: 1 } }); s.phase = "won"; return s; },
};
