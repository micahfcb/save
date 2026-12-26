/** Night in the planetarium. The projector stands behind the left shoulder of the camera's first view, a warm strip of light runs around below the dome. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(-0.42, 0.80, 0.42);
/** Toward the light of the projector. */
export const KEY: V3 = [-0.42 / long, 0.80 / long, 0.42 / long];
/** How far the seats reach: inner edge of the first row, step to the second, and the wall behind them. */
export const SEATS = 23.6, WALL = 28.4;
