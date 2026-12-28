import type { Solid, WorldSpec } from "../contract.ts";

/**
 * A football field in heavy snow, for a snack party: goal posts of pretzel sticks, biscuits as players, mugs with marshmallows as fans.
 * The ball has to be carried from the near half to the golden end zone before the jail, so the whole middle is open. Everything tall stands at the side lines.
 */
/** The golden end zone: from this line to the jail, and so far to each side. */
export const END = { z: -9, half: 9.5, middle: -11.2 };

const dummy = (id: string, x: number, z: number): Solid => ({ id, look: "dummy", pos: [x, 0, z], turn: Math.atan2(x, -z), shape: { kind: "round", r: 1.15 }, h: 2.7, bouncy: true });
const bench = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "bench", pos: [x, 0, z], turn, shape: { kind: "box", w: 4.6, d: 1.3 }, h: 1.3 });
const tower = (id: string, x: number, z: number): Solid => ({ id, look: "tower", pos: [x, 0, z], turn: Math.atan2(x, -z), shape: { kind: "round", r: 0.9 }, h: 9 });
const dip = (id: string, x: number, z: number): Solid => ({ id, look: id, pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.7 }, h: 2.2 });
const post = (id: string, x: number): Solid => ({ id, look: "post", pos: [x, 0, -13.6], turn: 0, shape: { kind: "round", r: 0.4 }, h: 9 });

export const snowbowl: WorldSpec = {
  id: "snowbowl",
  boss: "cheese",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    post("post-1", -7), post("post-2", 7),
    tower("tower-1", -16.8, -10.6), tower("tower-2", 16.8, -10.6), tower("tower-3", -16, 12.4), tower("tower-4", 16, 12.4),
    dummy("dummy-1", -14.2, -5.4), dummy("dummy-2", 14.2, -5.4), dummy("dummy-3", -13.8, 6.6), dummy("dummy-4", 13.8, 6.6),
    bench("bench-1", -17.6, 0.8, -Math.PI / 2), bench("bench-2", 17.6, 0.8, Math.PI / 2),
    dip("dip-1", -13.4, 16.6), dip("dip-2", 13.6, 16.4),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -4], [3.5, 0, -4], [0, 0, 0.5], [-6.5, 0, 1], [6.5, 0, 1], [-10, 0, -3], [10, 0, -3], [-4.5, 0, 6.5], [4.5, 0, 6.5]],
  bossStart: [0, 0, -6],
  photo: [[-3.1, 4.0, 13.1], [0.4, 3.9, -17]],
};
