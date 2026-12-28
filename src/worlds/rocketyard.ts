import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wall = (id: string, x: number, z: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const block = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const LAUNCH_PAD: V3 = [0, 0.42, -1];
export const LAUNCH_CABIN: V3 = [0, 3.84, -1];
export const LAUNCH_SOCKET: V3 = [0, 0.1, 1.05];
export const LAUNCH_CONSOLE: V3 = [7.15, 0.68, 0.85];
export const LAUNCH_BOLT: V3 = [6.1, 0.22, -5.2];
export const LAUNCH_BOLT_LOCK: V3 = [1.02, 1.95, -0.86];
export const LAUNCH_MODULES = [
  { pos: [-5.4, 0.16, 4.1] as V3, h: 1.34, r: 1.48, y: 0.42 },
  { pos: [5.35, 0.16, 4.55] as V3, h: 1.16, r: 1.21, y: 1.76 },
  { pos: [-5.75, 0.16, -3.15] as V3, h: 0.92, r: 1.04, y: 2.92 },
] as const;

export const rocketyard: WorldSpec = {
  id: "rocketyard",
  boss: "launchy",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wall("wall-1", -13.15, -13.7), wall("wall-2", 13.15, -13.7), wall("wall-3", -18.75, -4.9), wall("wall-4", 18.75, -4.9), wall("wall-5", -17.55, 10.1), wall("wall-6", 17.55, 10.1),
    block("block-1", -18.55, 3.2), block("block-2", 18.55, 3.2),
    drum("drum-1", -12.15, -5.45), drum("drum-2", 12.15, -5.45), drum("drum-3", -12.8, 7.85), drum("drum-4", 12.8, 7.85),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: LAUNCH_CABIN,
  /** The photo in the museum: eye, and where it looks. */
  photo: [[8.65, 5.7, 14.75], [.58, 5.05, -1.7]],
};
