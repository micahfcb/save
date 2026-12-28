import type { Solid, WorldSpec } from "../contract.ts";

/** Tall wire doodles and stacked marker caps border a clear drawing sheet. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const doodle = (id: string, x: number, z: number, width: number, height: number): Solid => ({ id, look: "wall", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: width, d: 1.1 }, h: height });
const caps = (id: string, x: number, z: number): Solid => ({ id, look: "block", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.1, d: 2.2 }, h: 2.7 });
const coil = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.35 }, h: 1.35, bouncy: true });

export const penland: WorldSpec = {
  id: "penland",
  boss: "inky",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    doodle("wall-1", -13.4, -13.4, 4.5, 5.2), doodle("wall-2", 13.4, -13.4, 4.6, 4.7),
    doodle("wall-3", -19, -4.6, 3.7, 4.6), doodle("wall-4", 19, -4.6, 3.9, 5),
    doodle("wall-5", -17.4, 10.4, 4.1, 4), doodle("wall-6", 17.4, 10.4, 3.9, 4.2),
    caps("block-1", -19, 3.4), caps("block-2", 19, 3.2),
    coil("drum-1", -12.6, -5), coil("drum-2", 12.8, -4.4), coil("drum-3", -12.8, 7.4), coil("drum-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -5.6],
  photo: [[-3.6, 6.2, 19.5], [0.6, 2.7, -9]],
};
