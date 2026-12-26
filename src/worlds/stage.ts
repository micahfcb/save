import type { Solid, WorldSpec } from "../contract.ts";

/**
 * A rock stage at night. Loud Larry has his star in the middle, before the jail. The big speakers stand on records of vinyl in the floor (src/sim/bosses/rocker-chain.ts), and nothing may stand
 * between them, between the last one and him, or between the hero and them. So everything that is solid stands outside of |x| < 9.
 * Drums throw back whoever flies against them: two of them face each other before the jail.
 */
const box = (id: string, look: string, x: number, z: number, turn: number, w: number, d: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "box", w, d }, h, ...(bouncy && { bouncy }) });
const round = (id: string, look: string, x: number, z: number, r: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h, ...(bouncy && { bouncy }) });

export const stage: WorldSpec = {
  id: "stage",
  boss: "rocker",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    round("drum-1", "drum", -11.6, -12.2, 1.6, 1.9, true), round("drum-2", "drum", 11.6, -12.2, 1.6, 1.9, true),
    round("drum-3", "drum", -18.4, 5.2, 1.6, 1.9, true), round("drum-4", "drum", 18.4, 5.2, 1.6, 1.9, true),
    box("amp-1", "amp", -12.2, -4.2, 0.5, 3.2, 1.7, 1.6), box("amp-2", "amp", 12.2, -4.2, -0.5, 3.2, 1.7, 1.6),
    box("case-1", "case", -12.6, 8.4, -0.45, 3.2, 1.7, 1.4), box("case-2", "case", 12.6, 8.4, 0.45, 3.2, 1.7, 1.4),
    round("neck-1", "neck", -18.6, -5.6, 1.35, 7), round("neck-2", "neck", 18.6, -5.6, 1.35, 7),
    round("horn-1", "horn", -13.6, 15.2, 1.4, 3.6), round("horn-2", "horn", 13.8, 15, 1.4, 3.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-4.6, 0, 1.7], [-7.4, 0, 2.6], [0, 0, -4.5], [5.4, 0, 1.4], [8.2, 0, 2.6], [-6, 0, -7], [6, 0, -7], [-9.4, 0, 6], [9.4, 0, 6]],
  bossStart: [0, 0, -5],
  photo: [[-3.4, 6.2, 17], [0.6, 2.2, -8]],
};
