/** Noon at a picnic: the sun is high on the right and a little behind the camera, so that every crust has a warm side. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.55, 0.78, 0.42);
/** Toward the sun. */
export const KEY: V3 = [0.55 / long, 0.78 / long, 0.42 / long];
/** The napkin: blue and white squares, so many meters wide. The steel walls mirror it. */
export const CHECK = 1.9;
