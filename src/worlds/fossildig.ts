import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const strata = (id: string, x: number, z: number): Solid => ({ id, look: "strata", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const crate = (id: string, x: number, z: number): Solid => ({ id, look: "crate", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const plinth = (id: string, x: number, z: number): Solid => ({ id, look: "plinth", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const FOSSILS = ["jaw", "rib", "femur", "tail"] as const;
export const PILES: readonly V3[] = [[-5.1, 0, 4.9], [-1.7, 0, 5.8], [1.7, 0, 5.8], [5.1, 0, 4.9]];
export const SOCKETS = [
  { id: "socket-belly", at: [1.03, 1.28, 0.4] },
  { id: "socket-foot", at: [-1.1, 0.48, 0.55] },
  { id: "socket-tail", at: [0.5, 1.32, -1.28] },
  { id: "socket-nose", at: [0, 2.48, 1.64] },
] as const;
export const STANDS: readonly V3[] = [[-3.8, 0.9, -2], [3.6, 0.34, -2.4], [0, 0.92, -1.5], [0, 1.95, -4.1]];
export const CACHE: V3 = [0, 0, -6.6];

export const fossildig: WorldSpec = {
  id: "fossildig",
  boss: "bones",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    strata("strata-1", -13.4, -13.4), strata("strata-2", 13.4, -13.4), strata("strata-3", -19, -4.6), strata("strata-4", 19, -4.6), strata("strata-5", -17.4, 10.4), strata("strata-6", 17.4, 10.4),
    crate("crate-1", -19, 3.4), crate("crate-2", 19, 3.2),
    plinth("plinth-1", -12.6, -5), plinth("plinth-2", 12.8, -4.4), plinth("plinth-3", -12.8, 7.4), plinth("plinth-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -2.55],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-3.6, 5.4, 19], [0.6, 2.4, -9]],
};
