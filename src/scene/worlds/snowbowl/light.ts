/** A cold clear night under floodlights: white light from high up, blue in every shade, and gold from the end zone. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.46, 0.80, 0.40);
/** Toward the light. */
export const KEY: V3 = [0.46 / long, 0.80 / long, 0.40 / long];
/** The stands go around the field in three steps, but for the side where the heroes come in. `open`: half of the angle that they fill, from the north. */
export const STANDS = { r: 25.4, deep: 2.2, rise: 1.35, open: 2.25 };
/** The board with the four footballs behind the jail. */
export const BOARD = { y: 11, z: -31, w: 11.5, h: 3.9 };
/** The field: half its width, and where its lines are. */
export const FIELD = { x: 12.6, step: 4.5 };
