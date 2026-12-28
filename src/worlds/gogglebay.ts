import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wall = (id: string, x: number, z: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const block = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

/** The bubble trails, from the spot where the goggles discover her to the quiet pool. */
const route = (points: ReadonlyArray<readonly [number, number]>): readonly V3[] => points.map(([x, z], i) => [x, 0.55 + 0.09 * i, z]);
export const NELLY_ROUTES = [
  route([[0, 7.4], [-1.3, 4.1], [-3.4, 1], [-6.2, -2.2], [-7.4, -5.2]]),
  route([[-4.1, 6], [-5.8, 3], [-7.8, 0.5], [-6.6, -3.4], [-3.8, -6]]),
  route([[4.1, 6], [5.8, 3], [7.8, 0.5], [6.6, -3.4], [3.8, -6]]),
  route([[0, 7.15], [3.1, 4.8], [5.3, 2.3], [5.9, -1.5], [3.6, -4.7], [0, -6.6]]),
] as const;
export const NELLY_GOGGLES: readonly V3[] = [[0, 0.24, 10.3], [0, 0.24, 9.7], [0, 0.24, 9.7]];
export const NELLY_WHIRL: V3 = [2.1, 0.14, -0.8];
export const NELLY_WHIRL_R = 2.75;

export const gogglebay: WorldSpec = {
  id: "gogglebay",
  boss: "nelly",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wall("wall-1", -13.4, -13.4), wall("wall-2", 13.4, -13.4), wall("wall-3", -19, -4.6), wall("wall-4", 19, -4.6), wall("wall-5", -17.4, 10.4), wall("wall-6", 17.4, 10.4),
    block("block-1", -19, 3.4), block("block-2", 19, 3.2),
    drum("drum-1", -12.6, -5), drum("drum-2", 12.8, -4.4), drum("drum-3", -12.8, 7.4), drum("drum-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8], [-7.6, 0, -6.8], [7.6, 0, -6.8]],
  bossStart: [-6.2, 0, -2.2],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-8.2, 5.7, 13.6], [0.35, 2.65, -9.8]],
};
