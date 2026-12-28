import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wall = (id: string, x: number, z: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const block = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const GRABBY_HIGH = 6.45;
export const GRABBY_CHUTE: V3 = [0, 0.16, -12];
export const GRABBY_HOME: V3 = [0, GRABBY_HIGH, -4.6];
export const GRABBY_TOYS: readonly (readonly V3[])[] = [
  [[-3.6, 0, 2.8], [0, 0, 0], [1.95, 0, 7.2], [5.9, 0, -1.65]],
  [[4.8, 0, -2.3], [0, 0, 0], [-4.3, 0, 4.6], [1.6, 0, -3.9]],
  [[-6.2, 0, -1.2], [5.5, 0, 4.2], [-4.3, 0, 4.6], [1.6, 0, -3.9]],
];

export const plushmountain: WorldSpec = {
  id: "plushmountain",
  boss: "grabby",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wall("wall-1", -13.4, -13.4), wall("wall-2", 13.4, -13.4), wall("wall-3", -19, -4.6), wall("wall-4", 19, -4.6), wall("wall-5", -17.4, 10.4), wall("wall-6", 17.4, 10.4),
    block("block-1", -19, 3.4), block("block-2", 19, 3.2),
    drum("drum-1", -12.6, -5), drum("drum-2", 12.8, -4.4), drum("drum-3", -12.8, 7.4), drum("drum-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: GRABBY_HOME,
  /** The photo in the museum: eye, and where it looks. */
  photo: [[11.84, 2.79, 5.8], [18.45, 1.9, 0.7]],
};
