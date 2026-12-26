/** The last minutes of a hot day. The sun stands low on the left behind the table, so every toy has a burning edge and a long shade. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.78, 0.47, 0.42), seen = Math.hypot(0.62, 0.1, 0.78);
/** Toward the light, for everything that it falls on. */
export const KEY: V3 = [-0.78 / long, 0.47 / long, -0.42 / long];
/** Where the sun is seen. */
export const SUN: V3 = [-0.62 / seen, 0.1 / seen, -0.78 / seen];
const flat = Math.hypot(SUN[0], SUN[2]);
export const SUN_GLSL = `const vec3 SUN = vec3(${SUN.map((k) => k.toFixed(4)).join(", ")}), SUNWAY = vec3(${(SUN[0] / flat).toFixed(4)}, 0., ${(SUN[2] / flat).toFixed(4)});`;
