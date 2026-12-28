import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wall = (id: string, x: number, z: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const block = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const SPLINTER_BOARDS: readonly V3[] = [[-4.8, 0.76, 0.2], [4.8, 0.76, 0.2]];
export const SPLINTER_HALF = { x: 1.575, z: 3.65 };
export const SPLINTER_PEGS: readonly (readonly { board: number; x: number; z: number; bent?: boolean }[])[] = [
  [{ board: 0, x: 0, z: 2.7 }],
  [{ board: 0, x: -0.72, z: 2.7, bent: true }, { board: 1, x: 0.72, z: 2.7 }],
  [{ board: 1, x: -0.75, z: -2.7 }, { board: 0, x: 0.72, z: 2.7 }, { board: 1, x: 0.75, z: 2.7 }],
];

export const sawdust: WorldSpec = {
  id: "sawdust",
  boss: "splinter",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wall("wall-1", -13.4, -13.4), wall("wall-2", 13.4, -13.4), wall("wall-3", -19, -4.6), wall("wall-4", 19, -4.6), wall("wall-5", -17.4, 10.4), wall("wall-6", 17.4, 10.4),
    block("block-1", -19, 3.4), block("block-2", 19, 3.2),
    drum("drum-1", -12.6, -5), drum("drum-2", 12.8, -4.4), drum("drum-3", -12.8, 7.4), drum("drum-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8], [-7.3, 0, -7.4], [7.3, 0, -7.4]],
  bossStart: [0, 0, -5.4],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-10.2, 7.25, 18.9], [-.3, 2.05, -.8]],
};
