/** Night in a child's room, and it is cozy: paper lamps, two torches, and a little moon through the round window. */
import type { V3 } from "../../../contract.ts";
import { look } from "../../kit.ts";

const long = Math.hypot(-0.44, 0.80, 0.42);
/** Toward the light, for everything that it falls on. */
export const KEY: V3 = [-0.44 / long, 0.80 / long, 0.42 / long];
export function lightOf(): void {
  look.uKey.value.set(...KEY); look.uKeyColor.value.setRGB(1.02, 0.84, 0.66); look.uFillUp.value.setRGB(0.40, 0.42, 0.70); look.uFillDown.value.setRGB(0.30, 0.22, 0.24); look.uFront.value.setRGB(0.36, 0.31, 0.30); look.uRimColor.value.setRGB(1.05, 0.82, 0.62);
  look.uHazeColor.value.setRGB(0.085, 0.075, 0.19); look.uHazeKey.value.setRGB(0.24, 0.17, 0.22); look.uHaze.value.set(0.011, 30, 0.45); look.uSkyLow.value.setRGB(0.62, 0.42, 0.34); look.uSkyHigh.value.setRGB(0.14, 0.15, 0.42);
  look.uShadeTint.value.setRGB(0.94, 0.95, 1.10); look.uLightTint.value.setRGB(1.05, 1.0, 0.92); look.uGrade.value.set(1.12, 1.05, 0.30, 1); look.uShadeInk.value.set(0.02, 0.012, 0.07, 0);
}
