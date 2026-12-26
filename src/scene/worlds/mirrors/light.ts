/** A fair at night. The lamps are the light: thousands of warm bulbs over the heads, and the violet of the night in every shade. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.42, 0.80, 0.42);
/** Toward the light. */
export const KEY: V3 = [-0.42 / long, 0.80 / long, 0.42 / long];
/** The hall: a ring of tall mirrors between the pillars. */
export const HALL = { r: 24, many: 18, /** Turned by half a piece, so that the jail stands before a gap. */ half: 0.5, wide: 1.75, high: 4.5 };
/** The roof of light strings: where they hang from, and where they end. */
export const ROOF = { many: 18, top: 15, edge: 8.4 };
/** The great wheel behind the jail. */
export const WHEEL = { x: 0, y: 13.6, z: -39, r: 12.4 };
