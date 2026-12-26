/** Christmas evening in a living room. The big tree in the globe is the lamp: warm light from behind and above, and the blue of the snow in every shade. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.5, 0.78, 0.36);
/** Toward the light. */
export const KEY: V3 = [0.5 / long, 0.78 / long, -0.36 / long];
/** The trunk of the giant tree, how far its lowest branches reach, and how high they are. */
export const TREE = { x: 0, z: -30, reach: 25, low: 9.6 };
/** From here on the snow climbs, and there the glass stands on its golden foot. */
export const HILLS = 23.4, FOOT = 43;
/** Height of the snow outside of the arena. Inside it is flat. */
export const hill = (x: number, z: number): number => { const r = Math.hypot(x, z), a = Math.atan2(x, -z), k = Math.max(0, Math.min(1, (r - HILLS) / 13)); return k * k * (3 - 2 * k) * (2.1 + 1.1 * Math.sin(a * 5 + 1.3) + 0.6 * Math.sin(a * 11 + r * 0.3)) + (r > 22 ? 0.35 * Math.min(1, (r - 22) / 1.4) : 0); };
