import type { Solid, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wall = (id: string, x: number, z: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const block = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const CUP_GOAL_Z = -7.8;
export const CUP_KEEPER_Z = -7.2;
export const CUP_GOAL_HALF = [4.8, 4.3, 3.25] as const;
export const CUP_GATE_HALF = 1.14;
export const CUP_GATES = [[3.6], [6], [6, 1.2]] as const;
export const CUP_HOME = { x: 6.4, z: 3.6 };
export const CUP_LANES = { inner: 2.6, outer: 9.6, near: -1.5, far: 11.5 };

export const cupnight: WorldSpec = {
  id: "cupnight",
  boss: "keeper",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wall("wall-1", -13.4, -13.4), wall("wall-2", 13.4, -13.4), wall("wall-3", -19, -4.6), wall("wall-4", 19, -4.6), wall("wall-5", -17.4, 10.4), wall("wall-6", 17.4, 10.4),
    block("block-1", -19, 3.4), block("block-2", 19, 3.2),
    drum("drum-1", -12.6, -5), drum("drum-2", 12.8, -4.4), drum("drum-3", -12.8, 7.4), drum("drum-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8], [-7.3, 0, -7.1], [7.3, 0, -7.1]],
  bossStart: [0, 0, CUP_KEEPER_Z],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-.7, 12.2, 21], [.2, 2.50, -5.2]],
};
