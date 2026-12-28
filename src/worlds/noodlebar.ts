import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * A night market in a lacquered box: a square of wet boards between four noodle stalls. The boss is fed within 8 m of the middle, so nothing stands there, and everything
 * taller than a hero stands near the walls of the box.
 */
/** The front of a stall looks along (-sin turn, cos turn). */
const stall = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "stall", pos: [x, 0, z], turn, shape: { kind: "box", w: 5, d: 2.9 }, h: 4.6 });
/** Bamboo steamers, one on top of the other. */
const steamer = (id: string, x: number, z: number): Solid => ({ id, look: "steamer", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.25 }, h: 2.5 });
/** A paper parasol that lies open on the ground. Whoever is thrown at it bounces off. */
const parasol = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "parasol", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.6 }, h: 1.6, bouncy: true });
const cat = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "cat", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.15 }, h: 3 });
const crate = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "crate", pos: [x, 0, z], turn, shape: { kind: "box", w: 2.2, d: 1.6 }, h: 1.2 });

/** Where the pot of the waves stands, and round it the four things that it may ask for. */
export const POT: V3 = [0, 0, -1.5];
export const SHELF: readonly V3[] = [[-5.6, 0, -4.4], [5.6, 0, -4.4], [6.4, 0, 3], [-6.4, 0, 3]];

export const noodlebar: WorldSpec = {
  id: "noodlebar",
  boss: "ramen",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    stall("stall-1", -17.4, -6.8, -1.2), stall("stall-2", 17.4, -6.4, 1.22), stall("stall-3", -17.2, 8.8, -2.04), stall("stall-4", 17.2, 9.4, 2.08),
    steamer("steamer-1", -12.4, -13.2), steamer("steamer-2", 19, 1.6),
    parasol("parasol-1", -11.6, -5.4, 0.5), parasol("parasol-2", 11.8, -4.6, -0.6), parasol("parasol-3", 12.4, 14.8, 2.4),
    cat("cat-1", 12.6, -13, 0.5), crate("crate-1", -18.8, 1.2, 1.4), crate("crate-2", -12, 15.4, 0.5),
  ],
  props: [],
  heroStart: [0, 0, 13],
  crookStarts: [[-3.5, 0, -7], [3.5, 0, -7], [0, 0, -8], [-8.6, 0, 0.5], [8.6, 0, 0.5], [-9, 0, -8.6], [9, 0, -8.6], [-6.5, 0, 7.6], [6.5, 0, 7.6]],
  bossStart: [0, 0, -6.5],
  photo: [[-4.6, 5.4, 19.5], [1.2, 3.4, -10]],
};
