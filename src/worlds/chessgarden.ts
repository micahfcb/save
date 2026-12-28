import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wall = (id: string, x: number, z: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const block = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const ROOK_PITCH = 3.05;
export const ROOK_ORIGIN: V3 = [0, 0, -1];
export const ROOK_HOOF: V3 = [8.4, 0.12, 2.05];
export const ROOK_LEAF: V3 = [8.4, 0.12, -4.05];
export const ROOK_FINAL: V3 = [2, 0, 7.85];
export const rookSquare = (i: number, y = 0): V3 => [
  (i % 5 - 2) * ROOK_PITCH, y, ROOK_ORIGIN[2] + (Math.floor(i / 5) - 2) * ROOK_PITCH,
];

export const chessgarden: WorldSpec = {
  id: "chessgarden",
  boss: "rook",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wall("wall-1", -13.25, -13.65), wall("wall-2", 13.25, -13.65), wall("wall-3", -18.65, -4.9), wall("wall-4", 18.65, -4.9), wall("wall-5", -17.35, 10.65), wall("wall-6", 17.35, 10.65),
    block("block-1", -18.2, 3.85), block("block-2", 18.2, 3.85),
    drum("drum-1", -12.4, -5.25), drum("drum-2", 12.4, -5.25), drum("drum-3", -13.25, 7.5), drum("drum-4", 13.25, 7.5),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: rookSquare(11),
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-8.5, 6.4, 18.3], [.16, 2.1, -1.15]],
};
