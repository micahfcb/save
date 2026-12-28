import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * A building site of sand in the evening. A crane stands at the rim and holds a big magnet over the middle, so the middle is open sand:
 * the magnet and the digger need the room. Sand piles and pipes lie farther out, and two rubber mats on frames send a thrown crook to the jail.
 */
const pile = (id: string, x: number, z: number, r = 1.5): Solid => ({ id, look: "pile", pos: [x, 0, z], turn: x * 0.3, shape: { kind: "round", r }, h: r * 0.95 });
const pipes = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "pipes", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.6, d: 2.2 }, h: 1.9 });
const mat = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "mat", pos: [x, 0, z], turn, shape: { kind: "box", w: 5, d: 0.7 }, h: 2.5, bouncy: true });

/** The two pedals that drop the magnet, and the way of the magnet: round this place. See src/sim/magnet.ts. */
export const PEDALS: V3[] = [[-7, 0, 4.6], [7, 0, 4.6]];
export const MIDDLE: V3 = [0, 0, -0.8];

export const building: WorldSpec = {
  id: "building",
  boss: "digger",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    { id: "crane", look: "crane", pos: [16.4, 0, -10.6], turn: 0, shape: { kind: "box", w: 3, d: 3 }, h: 14 },
    { id: "house", look: "house", pos: [-16.6, 0, -9.4], turn: 0.55, shape: { kind: "box", w: 6, d: 4.4 }, h: 6 },
    { id: "mixer", look: "mixer", pos: [17.4, 0, 7.6], turn: -0.7, shape: { kind: "round", r: 1.5 }, h: 3 },
    { id: "tower", look: "scaffold", pos: [-17.6, 0, 8.6], turn: 0.3, shape: { kind: "box", w: 3, d: 2.4 }, h: 5.4 },
    mat("mat-west", -11.4, -7.4, Math.PI / 2), mat("mat-east", 11.4, -7.4, -Math.PI / 2),
    pile("pile-1", -14.4, 1), pile("pile-2", 14.6, 0.6, 1.3),
    pipes("pipes-1", -12.4, 13.8, 0.7), pipes("pipes-2", 12.6, 14, -0.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, 1], [3.5, 0, 0.6], [0, 0, -7], [-11, 0, 4], [11, 0, 4], [-5, 0, -8], [5, 0, -8], [-12.6, 0, -3], [12.6, 0, -2.6]],
  bossStart: [0, 0, -7.4],
  photo: [[-9.9, 5.49, 17.8], [3.12, 3.95, -7]],
};
