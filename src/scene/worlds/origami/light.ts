/** Very early morning. The sun stands low behind the paper mountains, a little left of the jail, and shines through every single sheet. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.35, 0.42, 0.84), seen = Math.hypot(0.33, 0.13, 0.94);
/** Toward the light, for everything that it falls on. */
export const KEY: V3 = [-0.35 / long, 0.42 / long, -0.84 / long];
/** Where the sun is seen: lower than its light, so that it glows through the mountains. */
export const SUN: V3 = [-0.33 / seen, 0.13 / seen, -0.94 / seen];
export const SUN_GLSL = `const vec3 SUN = vec3(${SUN.map((k) => k.toFixed(4)).join(", ")});`;
