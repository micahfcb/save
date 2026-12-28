/** Bright noon high above everything. The sun stands to the left, before the heroes, and is made of strips of paper. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.46, 0.80, 0.24), seen = Math.hypot(0.52, 0.42, 0.85);
/** Toward the light, and where the sun is seen: lower than its light. */
export const KEY: V3 = [-0.46 / long, 0.80 / long, 0.24 / long], SUN: V3 = [-0.52 / seen, 0.42 / seen, -0.85 / seen];
export const n1 = (x: number) => x.toFixed(4);
/** Meters below the clouds: the desk with its sheets. */
export const DESK = 46;
