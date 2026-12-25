import type { PropSpec, Solid, WorldSpec } from "../contract.ts";

/**
 * A land of felt and yarn, stretched in an embroidery hoop. NOT in `WORLDS` yet: the rules of the sock are not written.
 *
 * The sock comes up out of five holes. A pepper that is kicked into his open mouth makes him sick, so every hole has
 * two or three peppers within one kick (14 m) and nothing between them. Cover stands between the holes, and the way to the jail is free of both.
 */
/** Where the sock can come up. The rim is flat enough to fly over. */
export const HOLES: [number, number][] = [[4.2, -4.8], [-9.6, -7.6], [11.2, -7.6], [-8.2, 6.8], [8.4, 6.6]];
/** Inner half of a hole, and how far its knitted rim reaches. The cuff of the sock is 1.7 m wide. */
export const HOLE = 1.1, RIM = 1.75;

const pepper = (id: string, x: number, z: number): PropSpec => ({ id, kind: "pepper", pos: [x, 0, z], r: 1.4, start: true });
const yarn = (id: string, x: number, z: number, r: number, turn: number): Solid => ({ id, look: "yarn", pos: [x, 0, z], turn, shape: { kind: "round", r }, h: r * 1.9 });

export const felt: WorldSpec = {
  id: "felt",
  boss: "sock",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    yarn("yarn-1", -5.2, 0.6, 1.45, 0.3), yarn("yarn-2", 5.4, 1.2, 1.45, 2.1), yarn("yarn-3", -14.6, 11.4, 1.7, 1.2),
    { id: "spool-1", look: "spool", pos: [-15.6, 0, -8.6], turn: 0, shape: { kind: "round", r: 1.35 }, h: 3.6 },
    { id: "spool-2", look: "spool", pos: [15.8, 0, -8.4], turn: 0, shape: { kind: "round", r: 1.35 }, h: 3.6 },
    { id: "button-1", look: "button", pos: [14.2, 0, 10.6], turn: Math.PI + 0.75, shape: { kind: "box", w: 3.5, d: 0.8 }, h: 3.4 },
    { id: "cushion-1", look: "cushion", pos: [-11.6, 0, -1.4], turn: 0, shape: { kind: "round", r: 1.55 }, h: 1.8, bouncy: true },
    { id: "cushion-2", look: "cushion", pos: [11.8, 0, -1.6], turn: 1, shape: { kind: "round", r: 1.55 }, h: 1.8, bouncy: true },
    { id: "roll-1", look: "roll", pos: [-17.6, 0, 4.6], turn: Math.PI / 2 - 0.2, shape: { kind: "box", w: 5, d: 1.5 }, h: 1.5, bouncy: true },
    { id: "roll-2", look: "roll", pos: [17.8, 0, 4.2], turn: -Math.PI / 2 + 0.2, shape: { kind: "box", w: 5, d: 1.5 }, h: 1.5, bouncy: true },
  ],
  props: [pepper("pepper-1", 3.0, 7.0), pepper("pepper-2", -5.6, -10.6), pepper("pepper-3", 5.6, -10.6), pepper("pepper-4", -15.4, 0.4), pepper("pepper-5", 15.6, 0.2)],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.2, 0, -7], [1.2, 0, -8.6], [0, 0, 1], [-8, 0, 1.8], [8, 0, 2.2], [-13, 0, 4], [13, 0, 3], [-3.5, 0, 9], [3.5, 0, 9]],
  bossStart: [4.2, 0, -4.8],
};
