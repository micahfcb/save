import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const mountain = (id: string, x: number, z: number): Solid => ({ id, look: "mountain", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const crate = (id: string, x: number, z: number): Solid => ({ id, look: "crate", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const bumper = (id: string, x: number, z: number): Solid => ({ id, look: "bumper", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const SHAPES = ["straight", "curve", "bridge"] as const;
export const TRACK: readonly V3[] = [
  [-11, 0, -4.4], [-8, 0, -4.4], [-5.1, 0, -4.4], [-2.6, 0, -4.4], [0.2, 0, -4.35],
  [2.42, 0, -3.5], [4.15, 0, -1.42], [4.98, 0, 1.2], [5.15, 0.62, 4.4], [5.55, 0, 6.1], [5.72, 0, 8.1],
];
export const GAP_NODES = [2, 5, 8] as const;
export const RACKS: readonly V3[] = [[-6.7, 0, 2.25], [-2.7, 0, 3.8], [1.05, 0, 5.2]];
export const PILLOW = TRACK[TRACK.length - 1];

export const trainroom: WorldSpec = {
  id: "trainroom",
  boss: "choo",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    mountain("mountain-1", -13.4, -13.4), mountain("mountain-2", 13.4, -13.4), mountain("mountain-3", -19, -4.6), mountain("mountain-4", 19, -4.6), mountain("mountain-5", -17.4, 10.4), mountain("mountain-6", 17.4, 10.4),
    crate("crate-1", -19, 3.4), crate("crate-2", 19, 3.2),
    bumper("bumper-1", -12.6, -5), bumper("bumper-2", 12.8, -4.4), bumper("bumper-3", -12.8, 7.4), bumper("bumper-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: TRACK[0],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-0.7, 7.4, 21.8], [0.1, 1.9, -4.6]],
};
