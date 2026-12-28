import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * A crossing of two roads, and in each of its four corners a drum pad. The boss sings and the heroes answer on the pads, so between any two of them
 * the way is free, and the roads between them belong to him: he drives there. Everything tall stands outside of 11 m.
 */
const hill = (id: string, x: number, z: number, r = 1.7): Solid => ({ id, look: "hill", pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h: 3 });
const lolly = (id: string, x: number, z: number): Solid => ({ id, look: "lolly", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 0.75 }, h: 4.4 });
const bell = (id: string, x: number, z: number): Solid => ({ id, look: "bell", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 2.6 });
/** The bars of a glockenspiel as a low wall: whoever is thrown against it bounces off with a tune. */
const chime = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "chime", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.4, d: 1.5 }, h: 1.5, bouncy: true });

/** The four words of his song, and the four corners: far left, far right, near right, near left. Pad i begins in corner i, so the two words of the show lie beside him. */
export const PADS = ["la", "ca", "ba", "ka"] as const;
export const CORNERS: readonly V3[] = [[-5, 0, -3.2], [5, 0, -3.2], [5, 0, 5.4], [-5, 0, 5.4]];
export const PAD_R = 1.75;
/** The two roads cross here. They are so wide, and so far from the middle he turns round. */
export const ROAD = { x: 0, z: 1.1, w: 3.7, north: -9.4, south: 14, side: 13.4 };

export const songland: WorldSpec = {
  id: "songland",
  boss: "lacabaca",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    hill("hill-1", -17.8, -8, 2.1), hill("hill-2", 18, -7.6, 1.9), hill("hill-3", -17.4, 10.2, 2), hill("hill-4", 16.6, 11.6, 2.2),
    lolly("lolly-1", -12.6, -6), lolly("lolly-2", 12.9, -5.6), lolly("lolly-3", -12.2, 8.6), lolly("lolly-4", 12.4, 7.8), lolly("lolly-5", 5.6, 17.4), lolly("lolly-6", -6.4, 17.2),
    bell("bell-1", -19, 1.4), bell("bell-2", 19.2, 2),
    chime("chime-1", -11, -13.6, 0.4), chime("chime-2", 11.4, -13.4, -0.4),
  ],
  props: [],
  heroStart: [0, 0, 12],
  crookStarts: [[-3.4, 0, -6], [3.4, 0, -6], [0, 0, 1], [-8.6, 0, 1], [8.6, 0, 1], [-10, 0, -9], [10, 0, -9], [-8.8, 0, 10.6], [8.8, 0, 10.6]],
  bossStart: [ROAD.x, 0, ROAD.north],
  photo: [[-2.42, 7.66, 19.3], [0.25, 1.85, -6]],
};
