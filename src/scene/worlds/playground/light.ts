/** A clear, windy afternoon in October. The sun stands low on the right, over the shoulder of whoever looks to the jail, so every leaf glows and every post throws a long blue shade to the left. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.72, 0.52, 0.34);
/** Toward the light, for everything that it falls on. */
export const KEY: V3 = [0.72 / long, 0.52 / long, 0.34 / long];
