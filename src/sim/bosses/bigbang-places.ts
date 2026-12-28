import type { V3 } from "../../contract.ts";

/** Where the pieces of the old pictures land in the fight, for the rules and for the picture: the same numbers. */
/** Round 1, from the painting: two lanterns. */
export const LAMPS: readonly V3[] = [[-6.4, 0, -1.6], [6.4, 0, -1.6]];
/** Round 2, from the pop-up book: a card that lies open on the floor, and its red tab on the near side. */
export const CARD = { x: 0, z: -3, w: 8, d: 5.6 };
export const TAB: V3 = [0, 0, 1.7];
/** Round 3, from the crayon wall: three stars that are drawn on the floor, below a black scribble each. */
export const STARS: readonly V3[] = [[-6.2, 0, 3.2], [6.2, 0, 3.2], [0, 0, -7.4]];
export const STAR_R = 2.3;
/** The middle of the three stars. He floats there when all of them shine. */
export const HEART: V3 = [0, 0, -0.6];
/** The size of the Big Bang: the dot, the three rounds, and as large as he can get. 1 is 2 m high. */
export const SIZE = { dot: 0.4, stage: [0.8, 1.2, 1.7], puff: [0.62, 0.95, 1.4, 1.95, 2.6] } as const;
/** So wide is his ball, from the middle, at size 1. */
export const BALL_R = 0.8;
/** The heroes stand around him in the end, so far from his ball. */
export const RING = { gap: 1.5, open: 0.75 };
