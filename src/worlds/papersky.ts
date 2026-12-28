import type { PropSpec, Solid, V3, WorldSpec } from "../contract.ts";

/**
 * High up in a sky of folded paper. Nobody walks here: heroes and bad guys ride on paper planes, over a thin carpet of tissue clouds. In the middle stands a fan that turns.
 * It blows a straight path of wind. A board of cork hangs from a kite, and whoever is caught by the wind flies into it, nose first.
 */
const CORNER = Math.PI / 4;
export type FanSpec = { pos: V3; /** Heading of notch 0. Each kick turns it a quarter to the right. */ base: number };
/** 0: the one in the middle, always there. 1: beside the jail, only in the second round of the fight. */
export const FANS: FanSpec[] = [{ pos: [0, 0, -1], base: CORNER }, { pos: [10.4, 0, -8.1], base: 0 }];
/** So far blows a fan, and so wide is half of the path of its wind. */
export const WIND = { far: 10, half: 1.35 };
/** Where the wind of the first fan ends when the second one is there: right before it. */
export const MEET: V3 = [7.1, 0, -8.1];
/** The boards. `want`: the notch of each fan that blows there, -1 where it does not matter. */
export type BoardSpec = { pos: V3; /** Its face looks there. */ heading: number; want: [number, number] };
export const BOARDS: BoardSpec[] = [
  { pos: [-7.6, 0, -8.6], heading: 3 * CORNER, want: [3, -1] },
  { pos: [7.6, 0, -8.6], heading: 5 * CORNER, want: [0, -1] },
  { pos: [-3.2, 0, -8.1], heading: 2.7 * CORNER, want: [0, 3] },
];
export const LOOP = { r: 5.4 };

const fan = (i: number): PropSpec => ({ id: `fan-${i}`, kind: "fan", pos: FANS[i].pos, r: 1, start: false });
const board = (b: BoardSpec, i: number): PropSpec => ({ id: `board-${i}`, kind: "board", pos: b.pos, r: 1.6, start: false });
const round = (id: string, look: string, x: number, z: number, r: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h, bouncy });

export const papersky: WorldSpec = {
  id: "papersky",
  boss: "glider",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    round("fan", "fan", FANS[0].pos[0], FANS[0].pos[2], 0.8, 2.2),
    round("balloon-1", "balloon", -15.6, -8.4, 1.7, 6), round("balloon-2", "balloon", 16.4, -10.6, 1.7, 6),
    round("puff-1", "puff", -13.4, 1.6, 1.5, 2.6, true), round("puff-2", "puff", 13.6, 1.2, 1.5, 2.6, true),
    round("puff-3", "puff", -9.4, 12.6, 1.3, 2.3, true), round("puff-4", "puff", 9.6, 12.8, 1.3, 2.3, true),
    round("mill-1", "mill", -17.4, 7.4, 0.8, 5), round("mill-2", "mill", 17.4, 7.4, 0.8, 5),
  ],
  props: [fan(0), fan(1), ...BOARDS.map(board)],
  heroStart: [0, 0, 15],
  crookStarts: [[-4, 0, -4.6], [4, 0, -4.6], [0, 0, -7.4], [-7, 0, 0.5], [7, 0, 0.5], [-5.5, 0, 4], [5.5, 0, 4], [-8.5, 0, 8], [8.5, 0, 8]],
  bossStart: [-3.4, 0, 1.4],
  photo: [[-4.6, 3.8, 9.4], [-1.6, 3.4, -6]],
};
