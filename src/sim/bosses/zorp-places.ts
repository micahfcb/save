import type { V3 } from "../../contract.ts";

/** Where things are in the fight with Zorp, for the rules and for the picture: the same numbers. */
/** Three planet lamps hang on strings: the moon in the middle, the ringed one on the left, the red one on the right. y is 0: the light on the floor below them. */
export const LAMPS: readonly V3[] = [[0, 0, -3], [-5.4, 0, -2.4], [5.4, 0, -2.4]];
/** Each lamp has its own lever before it, with a cable of the same color. */
export const LEVERS: readonly V3[] = [[0, 0, 3.6], [-5.4, 0, 4], [5.4, 0, 4]];
/** The lamps of each round. */
export const ROUND: readonly (readonly number[])[] = [[0], [1, 2], [1, 2]];
/** He is so near the middle of the light when it counts. */
export const UNDER = 0.7;
/** Parts of the boss: three lamps, three levers, and his heavy boots. */
export const LAMP = 0, LEVER = 3, BOOTS = 6;
/** Size of Zorp: 1 is 2.2 m up to the top of his helmet. The lower end of a lamp, and so far he has to rise until his helmet hits it. */
export const SIZE = 1.15, TOP = 2.2, HANG = 4.15, RISE = HANG - TOP * SIZE;
/** The waves: a round rug with a lever in its middle. Everybody on it floats up. */
export const RUG = 4.3;
