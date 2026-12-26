/** Moments for the pictures of this world (scene/dev/world.html). The game never loads this file. */
import type { GameState, V3 } from "../../../contract.ts";
import { CUPS } from "../../../worlds/lunchbox.ts";
import { SHAPES } from "../../../sim/bosses/nugget-cups.ts";

type Make = (at: V3, heading: number) => GameState;
const row = (base: Make, at: V3, held: number, aim: number, all = 4): GameState => {
  const s = base(at, 0), part = (id: string, pos: V3, act: string, t = 1) => ({ id, pos, heading: 0, act, t, dur: act === "chew" ? 1.2 : 0 }), lies: V3[] = [[-3.4, 0, 3], [3.6, 0, 3.4], [-5.6, 0, 6.4], [6.2, 0, 6.8]];
  s.idea = { x: { held: held + 1, aim: aim + 1, tell: 0 }, parts: [...SHAPES.map((n, i) => part(`bit-${n}`, i === held ? [at[0], 2.2, at[2]] : lies[i], i === held ? "held" : i < all ? "lies" : "none")), ...SHAPES.map((n, i) => part(`cup-${n}`, CUPS[(i * 3 + 1) % 4], i < all ? "rest" : "none"))] }; s.units = s.units.slice(0, 1); return s;
};
export const scenes: Record<string, (base: Make) => GameState> = {
  cups: (base) => row(base, [0, 0, 9], -1, -1), held: (base) => { const s = row(base, [0, 0, 6], 2, 2); s.units[0].act = "carry"; return s; },
  fed: (base) => { const s = row(base, [0, 0, 3], 3, 0); s.units[0].act = "carry"; const p = s.idea!.parts!; p[1].act = "in"; p[1].pos = [...p[5].pos]; p[5].act = "full"; p[1].t = p[5].t = 3; p[6].act = "chew"; p[2].act = "chew"; return s; },
  /** Sir Nugget in one moment: `globalThis.him = { act, t, dur, gone, heading, size }` in the console before it. */
  him: (base) => {
    const m = (globalThis as { him?: { act?: string; t?: number; dur?: number; gone?: number; heading?: number; size?: number; far?: number } }).him ?? {}, s = base([-1.9, 0, m.far ?? 5.6], 0.2); s.units = s.units.slice(0, 1); s.phase = "boss";
    s.boss = { id: "nugget", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI + (m.heading ?? 0), stage: 1, act: m.act ?? "trot", t: m.t ?? 0.5, dur: m.dur ?? 2, size: m.size ?? 1, solid: 0, x: { gone: m.gone ?? 0 } }; return s;
  },
};
