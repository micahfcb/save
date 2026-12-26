/** Staged moments of the Night Bedroom for the test page: `await shot("still", "name")`. Each act of the spider for itself. */
import type { GameState, V3 } from "../../../contract.ts";
import { REMOTE, WAYS, type Way } from "../../../worlds/bedroom.ts";

type Base = (pos: V3, heading: number) => GameState;
const him = (act: string, t: number, dur: number, more: { at?: V3; x?: Record<string, number>; hero?: V3; turn?: number; stage?: number } = {}) => (base: Base): GameState => {
  const s = base(more.hero ?? [0, 0.9, 6], 0), at = more.at ?? [0, 0, -4]; s.phase = "boss"; s.units = s.units.filter((u) => u.side === "hero"); s.units[1].pos = [4.6, 0.9, 7]; s.units[2].pos = [-6, 0.9, 3]; s.units[3].pos = [9, 0.9, 2];
  s.boss = { id: "spider", pos: at, vel: [0, 0, 0], heading: more.turn ?? Math.PI, stage: more.stage ?? 1, act, t, dur, size: 1, solid: 1, x: { left: 4, way: 3, push: 0, demo: 0, leg: 1, tx: s.units[0].pos[0], tz: s.units[0].pos[2], ...more.x }, parts: [{ id: "pad", pos: [0, 0, 0], heading: 0, act: "none", t: 0, dur: 0 }] }; return s;
};
const on = (way: Way): V3 => [REMOTE.x + WAYS[way].x * REMOTE.arm, 0.9, REMOTE.z + WAYS[way].z * REMOTE.arm];
export const scenes: Record<string, (base: Base) => GameState> = {
  still: him("still", 1, 0), glare: him("glare", 0.5, 0.7), hiccup: him("hiccup", 0.6, 0.9), hang: him("enter", 0.9, 1.6), crouch: him("crouch", 0.9, 1), thud: him("thud", 0.6, 0.9), puzzled: him("puzzled", 1.2, 2.8),
  drive: him("drive", 0.6, 0, { hero: on("right"), at: [4, 0, -3.5], turn: Math.PI / 2 }), back: him("back", 1.2, 6.5, { at: [8, 0, -3.5], hero: [3, 0.9, 3], turn: Math.PI / 2 }), spring: him("spring", 0.5, 1.3, { at: [8, 0, -3.5], hero: [3, 0.9, 3], x: { left: 2 } }), dizzy: him("dizzy", 1, 7, { x: { left: 0 }, stage: 3 }),
};
