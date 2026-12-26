/** Late morning in a bright room: the sun comes from the right, high, and a little from behind the camera, so that every glaze has its white window. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.62, 0.74, 0.36);
/** Toward the sun. */
export const KEY: V3 = [0.62 / long, 0.74 / long, 0.36 / long];
