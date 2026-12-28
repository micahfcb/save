import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wall = (id: string, x: number, z: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const block = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const WOBBLE_KING: V3 = [0, 0, -4.8];
export const WOBBLE_JELLY: V3 = [0, 0.18, 3.8];
export const WOBBLE_ECHO: V3 = [4.8, 0.18, 2.4];
export const WOBBLE_CROWN = { y: 4.45, r: 1.22 };
export const WOBBLE_JELLY_R = 2.25;
export const WOBBLE_ECHO_R = 1.7;

export const jellycastle: WorldSpec = {
  id: "jellycastle",
  boss: "wobble",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wall("wall-1", -13.4, -13.4), wall("wall-2", 13.4, -13.4), wall("wall-3", -19, -4.6), wall("wall-4", 19, -4.6), wall("wall-5", -17.4, 10.4), wall("wall-6", 17.4, 10.4),
    block("block-1", -19, 3.4), block("block-2", 19, 3.2),
    drum("drum-1", -12.6, -5), drum("drum-2", 12.8, -4.4), drum("drum-3", -12.8, 7.4), drum("drum-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8], [-7.2, 0, -7.5], [7.2, 0, -7.5]],
  bossStart: WOBBLE_KING,
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-7.6, 6.8, 14.7], [0.5, 3.2, -8.4]],
};
