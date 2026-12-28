import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const wing = (id: string, x: number, z: number): Solid => ({ id, look: "wing", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const drape = (id: string, x: number, z: number): Solid => ({ id, look: "drape", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const reel = (id: string, x: number, z: number): Solid => ({ id, look: "reel", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const SCREEN_Z = -11.8, SCREEN_HALF = 9.8;
export const LENSES: readonly V3[] = [[-3.8, 1.22, 8.15], [4.7, 1.22, 8.15]];
export const TRAP: V3 = [0, 0, -6.25];
export const FOCUS_DEPTH = 3.8;

export const shadowstage: WorldSpec = {
  id: "shadowstage",
  boss: "wolfie",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wing("wing-1", -13.4, -13.4), wing("wing-2", 13.4, -13.4), wing("wing-3", -19, -4.6), wing("wing-4", 19, -4.6), wing("wing-5", -17.4, 10.4), wing("wing-6", 17.4, 10.4),
    drape("drape-1", -19, 3.4), drape("drape-2", 19, 3.2),
    reel("reel-1", -12.6, -5), reel("reel-2", 12.8, -4.4), reel("reel-3", -12.8, 7.4), reel("reel-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -2.25],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-3.6, 5.4, 19], [0.6, 2.4, -9]],
};
