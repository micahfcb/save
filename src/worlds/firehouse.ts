import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const box = (id: string, look: string, x: number, z: number, w: number, d: number, h: number, turn = inward(x, z)): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "box", w, d }, h });
const round = (id: string, look: string, x: number, z: number, r: number, h: number, bouncy?: true): Solid => ({ id, look, pos: [x, 0, z], turn: inward(x, z), shape: { kind: "round", r }, h, ...(bouncy && { bouncy }) });

/** The three hydrants. One of them is awake at a time. */
export const TAPS: readonly V3[] = [[0, 0, -4.6], [-7.6, 0, 3], [7.6, 0, 3]];
/** The brass pole, and how high the floor is from which one slides down. */
export const POLE: V3 = [6.4, 0, -9.4];
export const LOFT = 7.4;

export const firehouse: WorldSpec = {
  id: "firehouse",
  boss: "blaze",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    box("truck", "truck", -14.6, -4.6, 3.6, 10, 4, -1.1),
    box("lockers", "lockers", 17.6, -3.4, 6.4, 1.3, 3.6), box("kennel", "kennel", 17, 6.4, 2.6, 2.8, 2.6), box("bench", "bench", -17.4, 7.6, 4.4, 1.5, 2.2),
    round("pole", "pole", POLE[0], POLE[2], 0.3, LOFT), round("bell", "bell", 12.4, -11.6, 0.9, 3.4),
    // Rolled up hoses. The ball bounces off them.
    round("coil-1", "coil", -9.4, -10.6, 1.3, 1.4, true), round("coil-2", "coil", 13, 1.4, 1.3, 1.4, true), round("coil-3", "coil", -12.6, 4.6, 1.3, 1.4, true), round("coil-4", "coil", 10.6, 10.6, 1.3, 1.4, true),
    ...TAPS.map(([x, , z], i) => round(`tap-${i}`, "tap", x, z, 0.5, 1.3)),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -7], [3.5, 0, -7], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, -0.5], [9.5, 0, -0.5], [-5, 0, 7], [5, 0, 7]],
  bossStart: [5.6, 0, -7.6],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[3.4, 5.4, 16.5], [-2.6, 2.6, -9]],
};
