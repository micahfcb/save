import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * A workshop at night where everything has been printed: the floor is a printing plate, and big printers stand around it. The middle is open, for the professor and the three
 * stands with the spools. Farther out stand finished prints, and two springy mats of soft plastic send a thrown crook to the jail.
 */
/** The front of a thing looks to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const box = (id: string, look: string, x: number, z: number, w: number, d: number, h: number): Solid => ({ id, look, pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w, d }, h });
const round = (id: string, look: string, x: number, z: number, r: number, h: number): Solid => ({ id, look, pos: [x, 0, z], turn: inward(x, z), shape: { kind: "round", r }, h });
const mat = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "mat", pos: [x, 0, z], turn, shape: { kind: "box", w: 5, d: 0.8 }, h: 2.4, bouncy: true });

/** Where the spools wait. The third one only in the last stage. */
export const STANDS: V3[] = [[-7, 0, 4], [7, 0, 4], [0, 0, 10]];
/** The two printers of the waves (src/sim/spools.ts). The professor is their big brother, they sleep while he is there. */
export const DESKS: V3[] = [[-10.6, 0, -3.4], [10.6, 0, -3.4]];
/** Where the professor prints. */
export const PLATES: V3[] = [[0, 0, -3], [-5, 0, -0.6], [5, 0, -0.6]];

export const printlab: WorldSpec = {
  id: "printlab",
  boss: "printer",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    ...DESKS.map(([x, , z], i) => round(`desk-${i}`, "desk", x, z, 1.25, 2.9)),
    box("tower-1", "tower", -17.6, -8.4, 4, 3.4, 9), box("tower-2", "tower", 17.6, -8.4, 4, 3.4, 9),
    mat("mat-west", -12.4, -9.4, Math.PI / 2), mat("mat-east", 12.4, -9.4, -Math.PI / 2),
    round("rocket", "rocket", -17.4, 5.4, 1.6, 5.4), round("dino", "dino", 17.4, 5.4, 1.8, 4.2),
    round("vase", "vase", -12.8, 13.6, 1.3, 2.6), round("cube", "cube", 12.8, 13.6, 1.4, 2.4),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, 0], [3.5, 0, 0], [0, 0, -7], [-7, 0, -1], [7, 0, -1], [-5, 0, -8], [5, 0, -8], [-13, 0, 2.4], [13, 0, 2.4]],
  bossStart: [0, 0, -3],
  photo: [[2.4, 5.2, 17], [-0.6, 3.5, -9]],
};
