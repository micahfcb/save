/** Moments for the pictures of this world (scene/dev/world.html). The game never loads this file. */
import type { GameState, V3 } from "../../../contract.ts";

type Make = (at: V3, heading: number) => GameState;
const part = (id: string, pos: V3, act: string, t = 1) => ({ id, pos, heading: 0, act, t, dur: 0 });
export const scenes: Record<string, (base: Make) => GameState> = {
  light: (base) => { const s = base([0, 0, 6], 0); s.idea = { x: { fill: 0.45, both: 1, ring: -1 }, parts: [part("light", [0.6, 0, 1.5], "on")] }; return s; },
  /** Madame Glitz in one moment: `globalThis.her = { act, t, dur, stage, heading, size, fill, far, x }` in the console before it. */
  her: (base) => {
    const m = (globalThis as { her?: { act?: string; t?: number; dur?: number; stage?: 1 | 2 | 3; heading?: number; size?: number; fill?: number; far?: number; x?: number } }).her ?? {}, s = base([m.x ?? -1.9, 0, m.far ?? 5.6], 0.2); s.units = s.units.slice(0, 1); s.phase = "boss";
    s.boss = { id: "glitz", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI + (m.heading ?? 0), stage: m.stage ?? 1, act: m.act ?? "dance", t: m.t ?? 0.5, dur: m.dur ?? 2, size: m.size ?? 1, solid: 0, x: { fill: m.fill ?? 0.4, both: 1, cur: 0 }, parts: [part("light", [0, 0, 0.8], "on"), part("light", [6, 0, -3], "off"), part("ball", [0, 0, 0], "off")] }; return s;
  },
};
