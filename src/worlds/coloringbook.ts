import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * An open coloring book as large as a market square: white paper, thick black outlines, and no colour yet. On its edge stand the things to draw with.
 * Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss and the paint.
 */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
/** Felt pens side by side, as high as a house. */
const pens = (id: string, x: number, z: number): Solid => ({ id, look: "pens", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.8, d: 1.1 }, h: 4.6 });
/** An open box of water colours, and a pencil sharpener. */
const box = (id: string, look: string, x: number, z: number): Solid => ({ id, look, pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.4, d: 2.1 }, h: 2.4 });
/** A round rubber. The ball bounces off it. */
const rubber = (id: string, x: number, z: number): Solid => ({ id, look: "rubber", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.4, bouncy: true });

/** The four paints. Each colour has a shape of its own, so nobody has to tell the colours apart. 1 heart, 2 star, 3 drop, 4 leaf. */
export const PAINTS = ["", "heart", "star", "drop", "leaf"] as const;
export const PAINT_COLOR = ["#ffffff", "#ff3b4e", "#ffc814", "#1e8cff", "#2fbf4a"] as const;
/** Radius of a puddle on the ground. The picture has the same number. */
export const PUDDLE = 1.45;
/** Where the puddles lie: one list for each round. The places are changed about, so the shape counts and not the place. */
export const PUDDLES: V3[][] = [
  [[-6.4, 0, 4.4], [6.4, 0, 4.4]],
  [[-8, 0, 4], [8, 0, 3.4], [-5.4, 0, -5.4], [6, 0, -5]],
  [[-8, 0, 1.4], [0, 0, 9], [8, 0, 1.4]],
];
/** In the waves. */
export const POTS: V3[] = [[-5.6, 0, 6], [6, 0, 3.6], [-0.6, 0, -3.4]];

export const coloringbook: WorldSpec = {
  id: "coloringbook",
  boss: "blank",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    pens("pens-1", -13.4, -13.6), pens("pens-2", 13.4, -13.6), pens("pens-3", -19.2, -4.8), pens("pens-4", 19.2, -4.8), pens("pens-5", -17.2, 10.8), pens("pens-6", 17.2, 10.8),
    box("tin-1", "tin", -19, 3.2), box("sharpener-1", "sharpener", 19, 3),
    rubber("rubber-1", -13, -5.4), rubber("rubber-2", 13, -5), rubber("rubber-3", -13, 7.6), rubber("rubber-4", 13.2, 7),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -7], [3.5, 0, -7], [2.6, 0, 0], [-4, 0, 1], [4, 0, -2.6], [-9, 0, 0.5], [9.5, 0, 0.5], [-9, 0, 8.6], [5, 0, 8]],
  bossStart: [0, 0, -6],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-3.6, 6.4, 19], [0.6, 2.2, -9]],
};
