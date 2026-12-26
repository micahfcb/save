import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * A street court between brick houses, at golden hour.
 *
 * The trick: three basketballs lie on painted dots, wide apart, so one is near from everywhere. The middle stays free, because the boss is walked round there.
 */
export const BALLS: V3[] = [[-7.6, 0, 3.4], [7.9, 0, 2], [0.6, 0, -7.2]];

const drum = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.05 }, h: 2.3, bouncy: true });
const tires = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "tires", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.35 }, h: 2.1, bouncy: true });
const bench = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "bench", pos: [x, 0, z], turn, shape: { kind: "box", w: 4.6, d: 1.5 }, h: 1.3 });
const crate = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "crate", pos: [x, 0, z], turn, shape: { kind: "box", w: 2.4, d: 2.4 }, h: 2.2, bouncy: true });

export const court: WorldSpec = {
  id: "court",
  boss: "hoop",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    bench("bench-1", -14.8, 7.4, 1.25), bench("bench-2", 15.4, 6.2, -1.3),
    drum("drum-1", -12.4, -9.6, 0.4), drum("drum-2", 18.4, -1.2, 1.2),
    tires("tires-1", 12.4, -10.6, 0.3), tires("tires-2", -13.4, 13, 0.8),
    { id: "box-1", look: "boombox", pos: [-16.6, 0, -2.6], turn: 1.35, shape: { kind: "box", w: 4.2, d: 1.5 }, h: 2.7 },
    { id: "hydrant-1", look: "hydrant", pos: [13.2, 0, 12.8], turn: -0.6, shape: { kind: "round", r: 0.9 }, h: 2.4 },
    crate("crate-1", -9.4, -13.2, 0.35), crate("crate-2", 16.8, -7.2, -0.25),
  ],
  props: [],
  photo: [[-2.2, 5.6, 17.5], [0.8, 4.2, -8]],
  heroStart: [0, 0, 15],
  crookStarts: [[-5.4, 0, -0.6], [5.6, 0, -2.4], [0, 0, 1.2], [-2.8, 0, -4.4], [3.6, 0, -6.6], [-10.4, 0, -3.6], [11, 0, -4.4], [-9.6, 0, 7.6], [9.8, 0, 6.8]],
  bossStart: [0, 0, 0.5],
};
