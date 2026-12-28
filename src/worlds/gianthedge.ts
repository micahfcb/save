import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const hedge = (id: string, x: number, z: number): Solid => ({ id, look: "hedge", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const pot = (id: string, x: number, z: number): Solid => ({ id, look: "pot", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const mushroom = (id: string, x: number, z: number): Solid => ({ id, look: "mushroom", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const FLOWERS: readonly V3[] = [[-3.9, 0, 1.6], [4, 0, 1.2]];
export const SPRING: V3 = [0, 0, 7.4];
export const SNAIL_HOME: V3 = [0, 0, -2.8];

export const gianthedge: WorldSpec = {
  id: "gianthedge",
  boss: "weed",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    hedge("hedge-1", -13.4, -13.4), hedge("hedge-2", 13.4, -13.4), hedge("hedge-3", -19, -4.6), hedge("hedge-4", 19, -4.6), hedge("hedge-5", -17.4, 10.4), hedge("hedge-6", 17.4, 10.4),
    pot("pot-1", -19, 3.4), pot("pot-2", 19, 3.2),
    mushroom("mushroom-1", -12.6, -5), mushroom("mushroom-2", 12.8, -4.4), mushroom("mushroom-3", -12.8, 7.4), mushroom("mushroom-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -7],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-3.6, 5.4, 19], [0.6, 2.4, -9]],
};
