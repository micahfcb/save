import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wall = (id: string, x: number, z: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const block = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const YAWN_CORNERS: V3[] = [[-2.55, 0.58, -3.7], [2.55, 0.58, -3.7]];
export const YAWN_LAMP: V3 = [6, 0.8, 0];
export const YAWN_TOYS = [
  { id: "toy-duck", pos: [4.08, 0.08, -2.36] as V3 },
  { id: "toy-bear", pos: [5.45, 0.08, -4.1] as V3 },
  { id: "toy-horn", pos: [1.26, 0.08, 0.76] as V3 },
];
export const YAWN_DETOUR: V3 = [2.62, 0.05, -0.16];

export const pajamaparty: WorldSpec = {
  id: "pajamaparty",
  boss: "yawn",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wall("wall-1", -12.9, -13.7), wall("wall-2", 12.9, -13.7), wall("wall-3", -18.2, -5.9), wall("wall-4", 18.2, -5.9), wall("wall-5", -16.8, 10.7), wall("wall-6", 16.8, 10.7),
    block("block-1", -17.75, 3.4), block("block-2", 17.75, 3.3),
    drum("drum-1", -11.8, -5.5), drum("drum-2", 12.2, -5.6), drum("drum-3", -12.4, 7.1), drum("drum-4", 12.8, 7.2),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -6],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-9.1, 5.3, 9.6], [.55, 5.08, -4.4]],
};
