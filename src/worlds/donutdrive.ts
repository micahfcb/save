import type { Solid, WorldSpec } from "../contract.ts";

/**
 * A bakery early in the morning, and everybody is as small as a crumb: the floor is a baking table. Three machines stand in the middle (src/sim/bosses/dough-machine.ts): what glazes, what sprinkles, and the box between them, which is low, so a thrown bad guy flies over it.
 * South of them it is free, |x| < 9: there Dough Don stands, and the hero walks round him.
 */
const box = (id: string, look: string, x: number, z: number, turn: number, w: number, d: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "box", w, d }, h, ...(bouncy && { bouncy }) });
const round = (id: string, look: string, x: number, z: number, r: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h, ...(bouncy && { bouncy }) });

export const donutdrive: WorldSpec = {
  id: "donutdrive",
  boss: "dough",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    box("slot-1", "machine", -8.4, -2.8, 0, 3.4, 2.6, 4.4), box("slot-3", "machine", 8.4, -2.8, 0, 3.4, 2.6, 4.4), box("slot-2", "box", 0, -7.2, 0, 3.2, 2.8, 1.3),
    round("bun-1", "bun", -13.6, -9.8, 1.7, 1.7, true), round("bun-2", "bun", 13.6, -9.8, 1.7, 1.7, true),
    round("bun-3", "bun", -18.4, 5.6, 1.7, 1.7, true), round("bun-4", "bun", 18.4, 5.6, 1.7, 1.7, true),
    round("jar-1", "jar", -18, -3.6, 1.7, 5.4), round("jar-2", "jar", 18, -3.6, 1.7, 5.4),
    round("cup-1", "cup", -12.6, 9.6, 1.5, 2.4), round("cup-2", "cup", 12.6, 9.6, 1.5, 2.4),
    round("bowl-1", "bowl", -14.4, 15, 1.7, 1.9), round("bowl-2", "bowl", 14.6, 14.8, 1.7, 1.9),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-0.8, 0, 3.4], [1, 0, 1.4], [-0.6, 0, -0.8], [-7.6, 0, 2.6], [7.6, 0, 2.6], [-10.4, 0, -3], [10.4, 0, -3], [-9, 0, 7], [9, 0, 7]],
  bossStart: [0, 0, 3],
  photo: [[-3.4, 5.6, 16], [0.4, 2.4, -7]],
};
