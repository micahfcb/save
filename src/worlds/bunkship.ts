import type { Solid, WorldSpec } from "../contract.ts";

/**
 * A bunk bed that is a space ship, at night. You are very small and stand on the lower bunk. Behind is the ladder and the upper bunk, with the round window over the jail. Pillows, blocks and books at the edge.
 * The middle, 11 m around, is free: there hang the planet lamps, and before them stand the levers (sim/bosses/zorp-places.ts).
 */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const box = (id: string, look: string, x: number, z: number, w: number, d: number, h: number, turn = inward(x, z)): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "box", w, d }, h });
const round = (id: string, look: string, x: number, z: number, r: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h, ...(bouncy && { bouncy }) });

export const bunkship: WorldSpec = {
  id: "bunkship",
  boss: "zorp",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    // The four posts of the bed.
    round("post-1", "post", -13.4, -14.2, 1.1, 14), round("post-2", "post", 13.4, -14.2, 1.1, 14), round("post-3", "post", -18.4, 9.4, 1.1, 5), round("post-4", "post", 18.4, 9.4, 1.1, 5),
    // Two torches lie there and shine across the sheet. The panel is the cockpit out of a box.
    box("torch-1", "torch", -17.6, -6.6, 2, 4.4, 2, 1.95), box("torch-2", "torch", 17.6, -6.6, 2, 4.4, 2, -1.95),
    box("panel", "panel", -19, 2, 3.6, 1.6, 3.2), box("books", "books", 19, 1.8, 3.2, 2.4, 2.6),
    round("pillow-1", "pillow", -12.6, -9, 1.5, 1.6, true), round("pillow-2", "pillow", 12.6, -9, 1.5, 1.6, true), round("pillow-3", "pillow", -13.4, 7.2, 1.5, 1.6, true), round("pillow-4", "pillow", 13.4, 7.2, 1.5, 1.6, true),
    box("blocks", "blocks", -9.4, 17.6, 2.8, 1.8, 2.2), box("clock", "clock", 9.4, 17.6, 2.4, 1.6, 2.2),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -2.5], [-4.5, 0, -1], [4.5, 0, -1], [-9, 0, 0.5], [9.5, 0, 0.5], [-7, 0, 8.5], [7, 0, 8.5]],
  bossStart: [0, 0, -9],
  photo: [[-3.4, 5.4, 18], [0.6, 3, -9]],
};
