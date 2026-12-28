/** Moments of the bunk rocket for the test page: ?world=bunkship, then `await shot("one", "name")`. */
import type { Boss, GameState, V3 } from "../../../contract.ts";
import { LAMPS, LEVERS, RISE, SIZE } from "../../../sim/bosses/zorp-places.ts";

type Make = (at: V3, heading: number) => GameState;
function fight(make: Make, at: V3, stage: number, act: string, t: number, dur: number, over: { pos?: V3; lamp?: number; g?: number; boots?: number; parts?: Record<number, [string, number, number]>; boot?: [string, number, number] } = {}): GameState {
  const s = make(at, 0), lamp = over.lamp ?? (stage === 1 ? 0 : 1), here = stage === 1 ? [0] : [1, 2], all = [...LAMPS, ...LEVERS];
  const b: Boss = { id: "zorp", pos: over.pos ?? [LAMPS[lamp][0], 0, LAMPS[lamp][2]], vel: [0, 0, 0], heading: Math.PI, stage: stage as Boss["stage"], act, t, dur, size: SIZE, solid: 0, x: { g: over.g ?? 0, gs: -1, lamp, boots: over.boots ?? 0, show: 0 }, parts: [...all.map((pos, i) => { const p = over.parts?.[i] ?? (here.includes(i % 3) ? [i < 3 ? "hang" : "ready", 1, 0] : [i < 3 ? "up" : "off", 0, 0]); return { id: `p${i}`, pos: [...pos] as V3, heading: 0, act: p[0] as string, t: p[1] as number, dur: p[2] as number }; }), { id: "boots", pos: [-7.5, 0, 0.4] as V3, heading: 0, act: over.boot?.[0] ?? (over.boots ? "on" : "off"), t: over.boot?.[1] ?? 0, dur: over.boot?.[2] ?? 0 }] };
  s.phase = "boss"; s.boss = b; s.units = s.units.filter((u) => u.side === "hero"); s.units[1].pos = [2.4, 0, at[2] + 0.4]; s.units[2].pos = [-7.6, 0, 6]; s.units[3].pos = [8.4, 0, 1.6]; if (over.g) for (const u of s.units) u.pos[1] = over.g * 1.0; return s;
}
export const scenes: Record<string, (make: Make) => GameState> = {
  waves(make) { const s = make([0, 0, 10], 0); s.idea = { x: { done: 0, wave: 1, g0: 0, g1: 0 }, parts: [{ id: "lever0", pos: [0, 0, 4], heading: 0, act: "ready", t: 1, dur: 0 }] }; return s; },
  wavesUp(make) { const s = make([0, 0, 10], 0); s.idea = { x: { done: 1, wave: 1, g0: 1, g1: 0 }, parts: [{ id: "lever0", pos: [0, 0, 4], heading: 0, act: "pulled", t: 1, dur: 1.7 }] }; let i = 0; for (const u of s.units) if (u.side === "crook" && i < 4) { u.act = "carried"; u.pos = [Math.sin(i * 1.7) * 2.8, 1.6 + i * 0.4, 4 + Math.cos(i * 1.7) * 2.8]; i++; } return s; },
  one: (make) => fight(make, [0.6, 0, 6.4], 1, "bask", 1.6, 6),
  oneRise: (make) => fight(make, [0.6, 0, 6.4], 1, "rise", 1.2, 1.5, { g: 0.9, pos: [0, RISE * 0.8, -3], parts: { 3: ["pulled", 1, 2.8] } }),
  oneBonk: (make) => fight(make, [0.6, 0, 6.4], 1, "fall", 0.06, 0.45, { g: 1, pos: [0, RISE * 0.96, -3], parts: { 3: ["pulled", 1.5, 2.8], 0: ["bump", 0.15, 1.6] } }),
  oneStun: (make) => fight(make, [0.6, 0, 3], 1, "stun", 1.5, 6),
  two: (make) => fight(make, [-4.6, 0, 7], 2, "bask", 1.6, 6),
  twoJump: (make) => fight(make, [0, 0, 8], 2, "leap", 0.5, 1.1, { pos: [-1, 3.6, -0.6] }),
  three: (make) => fight(make, [-4, 0, 5], 3, "bask", 1.6, 6, { boots: 1 }),
  threeSocks: (make) => fight(make, [-4, 0, 7], 3, "bask", 0.6, 6, { boot: ["lies", 1, 0] }),
  end(make) { const s = fight(make, [0, 0, 1], 3, "jailed", 2, 2.6, { pos: [0, 0, -16] }); s.phase = "won"; return s; },
};
