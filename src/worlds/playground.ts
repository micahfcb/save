import type { Solid, WorldSpec } from "../contract.ts";

/**
 * A playground in a park, on a windy evening in autumn. One giant swing stands over all of it: its bar lies high above the middle, from left to right, and its legs stand outside of the play.
 * The Swing King sweeps through a circle of 9 m, and on the ground behind both ends of his way somebody has to stand. So everything solid stands farther out than that,
 * low things first. The two tire piles throw everybody back toward the jail.
 */
const box = (id: string, look: string, x: number, z: number, turn: number, w: number, d: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "box", w, d }, h, ...(bouncy && { bouncy }) });
const round = (id: string, look: string, x: number, z: number, r: number, h: number): Solid => ({ id, look, pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h });

export const playground: WorldSpec = {
  id: "playground",
  boss: "swinger",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    round("leg-1", "leg", -16.6, -6.4, 0.55, 11), round("leg-2", "leg", -16.6, 3.4, 0.55, 11), round("leg-3", "leg", 16.6, -6.4, 0.55, 11), round("leg-4", "leg", 16.6, 3.4, 0.55, 11),
    box("tires-1", "tires", -10.6, -12.6, 1.35, 3.4, 1.3, 1.4, true), box("tires-2", "tires", 10.6, -12.6, -1.35, 3.4, 1.3, 1.4, true),
    box("seesaw", "seesaw", -10.6, 11.4, 0.5, 5, 1, 1.3),
    round("spring-1", "duck", 11.2, 9.6, 0.95, 1.9), round("spring-2", "snail", 7.4, 14, 0.95, 1.9),
    round("spinner", "spinner", 18.6, 9.6, 2, 1.4),
    box("slide", "slide", -19.4, 9.8, 1.1, 2.4, 4.6, 4.4),
    round("dome", "dome", -18.2, -13.2, 2.4, 3), round("tree-1", "tree", 18.4, -12.6, 1.1, 7),
    round("bin", "bin", 12.6, 16.6, 0.8, 1.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-4, 0, -6], [4, 0, -6], [0, 0, 3.5], [-8, 0, 1], [8, 0, 1], [-12, 0, 4], [12.5, 0, 4.5], [-4.6, 0, 8.6], [4.6, 0, 8.6]],
  bossStart: [0, 0, -1.5],
  photo: [[-4.2, 6.9, 19.1], [0.8, 3.6, -4.4]],
};
