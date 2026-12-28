import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const cabinet = (id: string, x: number, z: number): Solid => ({ id, look: "cabinet", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const glassrail = (id: string, x: number, z: number): Solid => ({ id, look: "glassrail", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const bumper = (id: string, x: number, z: number, r = 1.4): Solid => ({ id, look: "bumper", pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h: 1.5, bouncy: true });

export const ICONS = ["star", "bolt", "crescent"] as const;
export const BALL_R = 0.68;
export const PAD_R = 1.84;
export const PADS: readonly V3[] = [[-4.7, 0, 6.85], [4.7, 0, 6.85], [0, 0, 9.4]];
export const FLIPPERS: readonly V3[] = [[-4.65, BALL_R, 4.2], [4.65, BALL_R, 4.2], [0, BALL_R, 6.75]];
export const POCKETS: readonly V3[] = [[-7.2, 0, -7.75], [7.35, 0, -7.85], [0, 0, -10.45]];
export const BUMPERS: readonly V3[] = [[10.65, 0, 0.5], [-3.25, 0, -1.1]];
export const RETURN_LANES: readonly V3[] = [[-8.85, BALL_R, 1.45], [8.65, BALL_R, 0.6]];
export const FEEDS: readonly V3[] = [[-0.85, BALL_R, 1.25], [0.85, BALL_R, 1.65]];
const rim = (i: number): V3 => [POCKETS[i][0], BALL_R, POCKETS[i][2] + 0.75];
export const ROUTES: readonly (readonly V3[])[] = [
  [FLIPPERS[0], rim(0)],
  [FLIPPERS[1], [9.45, BALL_R, 0.5], rim(1)],
  [FLIPPERS[2], [-2.05, BALL_R, -1.1], rim(2)],
];

export const pinball: WorldSpec = {
  id: "pinball",
  boss: "tilt",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    bumper("bank-bolt", BUMPERS[0][0], BUMPERS[0][2], 0.55), bumper("bank-crescent", BUMPERS[1][0], BUMPERS[1][2], 0.55),
    cabinet("cabinet-1", -13.4, -13.4), cabinet("cabinet-2", 13.4, -13.4), cabinet("cabinet-3", -19, -4.6), cabinet("cabinet-4", 19, -4.6), cabinet("cabinet-5", -17.4, 10.4), cabinet("cabinet-6", 17.4, 10.4),
    glassrail("glassrail-1", -19, 3.4), glassrail("glassrail-2", 19, 3.2),
    bumper("bumper-1", -12.6, -5), bumper("bumper-2", 12.8, -4.4), bumper("bumper-3", -12.8, 7.4), bumper("bumper-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [-8.85, 0, 1.45],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-1.4, 11.4, 24.7], [0.1, 2.40, -2.9]],
};
