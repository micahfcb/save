import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wall = (id: string, x: number, z: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const block = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const ZIP_STANDS: readonly V3[] = [[-2, 0, -6.2], [3.6, 0, -6.8], [0, 0, -6.8]];
export const ZIP_STAGES: readonly (readonly number[])[] = [[0], [1], [2, 3]];
export const ZIP_ROUTES: readonly { id: string; points: readonly V3[]; jam?: number }[] = [
  { id: "zip-a", points: [[-5, .18, 9], [-5, .18, 3], [-2, .18, 0], [-2, .18, -5]] },
  { id: "zip-b", points: [[6, .18, 8], [7.6, .18, 3], [3.6, .18, -.4], [3.6, .18, -5.6]], jam: 7.2 },
  { id: "zip-left", points: [[-6.1, .18, 7.5], [-7.3, .18, 2.5], [-3.1, .18, -.9], [-2.15, .18, -5.9]] },
  { id: "zip-right", points: [[7, .18, 7.3], [8, .18, 1.4], [3.4, .18, -1.8], [2.15, .18, -5.9]], jam: 8.6 },
];

export const zipperland: WorldSpec = {
  id: "zipperland",
  boss: "zippy",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wall("wall-1", -13.4, -13.4), wall("wall-2", 13.4, -13.4), wall("wall-3", -19, -4.6), wall("wall-4", 19, -4.6), wall("wall-5", -17.4, 10.4), wall("wall-6", 17.4, 10.4),
    block("block-1", -19, 3.4), block("block-2", 19, 3.2),
    drum("drum-1", -12.6, -5), drum("drum-2", 12.8, -4.4), drum("drum-3", -12.8, 7.4), drum("drum-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8], [-7.3, 0, -7.2], [7.3, 0, -7.7]],
  bossStart: ZIP_STANDS[0],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-2.5, 11.0, 20.2], [0, 1.26, -1.40]],
};
