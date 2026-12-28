import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * The kitchen of a dumpling house in the evening: everything is as large as houses, steam comes out of the floor, and lanterns hang above.
 *
 * The trick: three round vents with a picture each (fish, flower, leaf), and a steamer basket with the same picture for each of them. They lie wide apart, so that he has to look for the right one.
 */
export const VENTS: V3[] = [[-5.6, 0, -1.8], [5.6, 0, -1.8], [0, 0, 5.4]];
/** Where the baskets lie, and where the lid lies. */
export const HOMES: V3[] = [[-7.4, 0, 5.4], [7.4, 0, 5.4], [0, 0, -6.6]];
export const LID: V3 = [0, 0, 0.4];

const inward = (x: number, z: number) => Math.atan2(x, -z);
const tower = (id: string, x: number, z: number, r: number, h: number): Solid => ({ id, look: "tower", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "round", r }, h });
/** Large dumplings on a plate. The ball bounces off them. */
const plate = (id: string, x: number, z: number): Solid => ({ id, look: "plate", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "round", r: 1.5 }, h: 1.7, bouncy: true });
const cup = (id: string, x: number, z: number): Solid => ({ id, look: "cup", pos: [x, 0, z], turn: inward(x, z) + 0.6, shape: { kind: "round", r: 1.05 }, h: 1.9, bouncy: true });

export const dimsum: WorldSpec = {
  id: "dimsum",
  boss: "bao",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    tower("tower-1", -13.2, -13, 2, 6.4), tower("tower-2", 13.4, -13.2, 2.1, 5.2), tower("tower-3", 18.2, 6.6, 1.9, 4.6),
    { id: "pot-1", look: "pot", pos: [-17.6, 0, 6.4], turn: inward(-17.6, 6.4), shape: { kind: "round", r: 2.1 }, h: 4 },
    plate("plate-1", -13, -4.6), plate("plate-2", 13.6, 11.6),
    cup("cup-1", 13, -5), cup("cup-2", -12.6, 12.4), cup("cup-3", 16.6, -1),
    { id: "sauce-1", look: "sauce", pos: [-18.4, 0, -1.6], turn: inward(-18.4, -1.6), shape: { kind: "round", r: 1.2 }, h: 4.2 },
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3, 0, -4.4], [3, 0, -4.4], [0, 0, -1.6], [-2.6, 0, 1.4], [2.8, 0, 1.4], [-9.4, 0, 0.6], [9.6, 0, 0.6], [-4.4, 0, 8], [4.6, 0, 8]],
  bossStart: [0, 0, -4.6],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-3.2, 5.6, 18.4], [0.6, 3.2, -9]],
};
