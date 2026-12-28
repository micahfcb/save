import type { Solid, WorldSpec } from "../contract.ts";

/**
 * Nothing, and out of it everything: a round floor of mother-of-pearl in a white space. The Big Bang has blown the pictures of the museum to bits, and a piece of each has landed at the edge.
 * The middle stays free, because in the fight the pieces that help land there (sim/bosses/bigbang-places.ts). The two piles of tires throw everybody back toward the jail.
 */
const box = (id: string, look: string, x: number, z: number, turn: number, w: number, d: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "box", w, d }, h, ...(bouncy && { bouncy }) });
const round = (id: string, look: string, x: number, z: number, r: number, h: number): Solid => ({ id, look, pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h });

export const bang: WorldSpec = {
  id: "bang",
  boss: "bigbang",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    box("tires-1", "tires", -10.6, -12.6, 1.35, 3.4, 1.3, 1.4, true), box("tires-2", "tires", 10.6, -12.6, -1.35, 3.4, 1.3, 1.4, true),
    round("crayons", "crayons", -16.9, -11.4, 1.4, 4.6), round("globe", "globe", 16.9, -11.4, 1.5, 3.6),
    box("canvas", "canvas", -19, -3, 1.35, 4, 0.9, 4), round("burst", "burst", 19.2, -3.4, 1.2, 4),
    box("house", "house", -18.4, 6, 1.9, 3, 2, 3.8), round("gear", "gear", 18.6, 5.2, 1.5, 3.6),
    round("hill", "hill", -13.6, 13.4, 2, 2.2), box("arch", "arch", 13.6, 13.4, -0.7, 3.8, 1, 3.2),
    round("crane", "crane", -6.4, 19, 1.2, 2.2), box("board", "board", 6.8, 18.8, -0.3, 2.8, 0.8, 2.4),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-4, 0, -5], [4, 0, -5], [0, 0, 3], [-8.5, 0, 0.5], [8.5, 0, 0.5], [-13, 0, 4], [13, 0, 4], [-5, 0, 9], [5, 0, 9]],
  bossStart: [0, 0, -2],
  photo: [[-2.6, 8.2, 19.3], [0.5, 4.3, -11]],
};
