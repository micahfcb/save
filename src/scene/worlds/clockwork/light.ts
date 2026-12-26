/** Morning behind the dial of the clock tower. The sun stands outside, behind the left half of the dial, and throws its picture on the floor. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(-0.44, 0.74, -0.42);
/** Toward the sun. */
export const KEY: V3 = [-0.44 / long, 0.74 / long, -0.42 / long];
/** The wall of the tower, how high it is, and the round window: its middle, and half its width. */
export const WALL = { r: 31, h: 34 }, DIAL = { y: 11.2, z: -29.4, r: 8.6 };
