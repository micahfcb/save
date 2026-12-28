import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const screen = (id: string, x: number, z: number): Solid => ({ id, look: "screen", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const cabinet = (id: string, x: number, z: number): Solid => ({ id, look: "cabinet", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const stool = (id: string, x: number, z: number): Solid => ({ id, look: "stool", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

/** Plaster mats face the player. Their silhouettes are always round, long, and star from left to right. */
export const PLASTERS: readonly V3[] = [[-4.25, 0, 4.8], [0, 0, 5.5], [4.25, 0, 4.8]];
export const SHAPES = ["round", "long", "star"] as const;
export const WOUNDS = [
  { id: "wound-ear", at: [-0.68, 2.52, 0.24], shape: 0 },
  { id: "wound-elbow", at: [0.96, 1.30, 0.47], shape: 1 },
  { id: "wound-knee", at: [-0.52, 0.63, 0.47], shape: 2 },
  { id: "wound-belly", at: [0.15, 1.40, 0.79], shape: 0 },
] as const;

export const booclinic: WorldSpec = {
  id: "booclinic",
  boss: "booboo",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    screen("screen-1", -13.4, -13.4), screen("screen-2", 13.4, -13.4), screen("screen-3", -19, -4.6), screen("screen-4", 19, -4.6), screen("screen-5", -17.4, 10.4), screen("screen-6", 17.4, 10.4),
    cabinet("cabinet-1", -19, 3.4), cabinet("cabinet-2", 19, 3.2),
    stool("stool-1", -12.6, -5), stool("stool-2", 12.8, -4.4), stool("stool-3", -12.8, 7.4), stool("stool-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -2.15],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-3.6, 5.4, 19], [0.6, 2.4, -9]],
};
