import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const coveRock = (id: string, x: number, z: number): Solid => ({ id, look: "cove-rock", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const ropeRock = (id: string, x: number, z: number): Solid => ({ id, look: "rope-rock", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const barrel = (id: string, x: number, z: number): Solid => ({ id, look: "barrel", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const MAP: V3 = [0, 0, 8.55];
export const PALM_X = -9, ROCK_Z = -8.3;
export const SHELL: V3 = [8.8, 0, 6.7];
export const DIGS: readonly V3[] = [
  [-4.4, 0, -4.4], [0, 0, -4.4], [4.4, 0, -4.4],
  [-4.4, 0, 0], [0, 0, 0], [4.4, 0, 0],
  [-4.4, 0, 4.4], [0, 0, 4.4], [4.4, 0, 4.4],
];

export const treasurecove: WorldSpec = {
  id: "treasurecove",
  boss: "pincer",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    coveRock("cove-rock-1", -13.4, -13.4), coveRock("cove-rock-2", 13.4, -13.4), coveRock("cove-rock-3", -19, -4.6), coveRock("cove-rock-4", 19, -4.6), coveRock("cove-rock-5", -17.4, 10.4), coveRock("cove-rock-6", 17.4, 10.4),
    ropeRock("rope-rock-1", -19, 3.4), ropeRock("rope-rock-2", 19, 3.2),
    barrel("barrel-1", -12.6, -5), barrel("barrel-2", 12.8, -4.4), barrel("barrel-3", -12.8, 7.4), barrel("barrel-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -6.1],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-5.5, 9.3, 19.6], [0.28, 1.37, -1.8]],
};
