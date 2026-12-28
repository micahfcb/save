/** Noon in the planet park: a white sun high behind the left shoulder of the camera, turquoise sky, and green light from the grass. When all planets stand in the lane, the moon goes before the sun and it is night for a moment. */
import { Color, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { look } from "../../kit.ts";

const long = Math.hypot(-0.50, 0.80, 0.34);
/** Toward the sun. */
export const KEY: V3 = [-0.50 / long, 0.80 / long, 0.34 / long];
/** Where the moon stands in the sky, and in the eclipse the black sun with its white ring. */
export const DISC: V3 = [0.262, 0.118, -0.958];
/** How dark it is, 0 to 1. Everything in this place that shines in the dark reads it. */
export const dark = { value: 0 };

type Shade = { key: Color; up: Color; down: Color; front: Color; rim: Color; haze: Color; hazeKey: Color; low: Color; high: Color; shade: Color; ink: [number, number, number] };
const rgb = (r: number, g: number, b: number) => new Color().setRGB(r, g, b);
const DAY: Shade = { key: rgb(1.62, 1.46, 1.16), up: rgb(0.44, 0.58, 0.72), down: rgb(0.27, 0.36, 0.20), front: rgb(0.24, 0.23, 0.22), rim: rgb(1.15, 1.10, 0.95), haze: rgb(0.52, 0.86, 0.94), hazeKey: rgb(0.95, 1, 0.92), low: rgb(0.80, 1.0, 0.98), high: rgb(0.10, 0.44, 0.74), shade: rgb(0.94, 0.99, 1.07), ink: [0.03, 0.055, 0.09] };
const NIGHT: Shade = { key: rgb(0.30, 0.38, 0.78), up: rgb(0.13, 0.17, 0.42), down: rgb(0.13, 0.12, 0.24), front: rgb(0.34, 0.32, 0.48), rim: rgb(0.70, 0.90, 1.55), haze: rgb(0.045, 0.060, 0.190), hazeKey: rgb(0.10, 0.12, 0.30), low: rgb(0.20, 0.24, 0.52), high: rgb(0.02, 0.03, 0.13), shade: rgb(0.92, 0.95, 1.16), ink: [0.008, 0.010, 0.045] };
export const SKY_DAY = DAY;
const pairs: [{ value: Color | Vector3 }, keyof Shade][] = [[look.uKeyColor, "key"], [look.uFillUp, "up"], [look.uFillDown, "down"], [look.uFront, "front"], [look.uRimColor, "rim"], [look.uHazeColor, "haze"], [look.uHazeKey, "hazeKey"], [look.uSkyLow, "low"], [look.uSkyHigh, "high"], [look.uShadeTint, "shade"]];
/** Writes the light between day (0) and the eclipse (1). */
export function shine(k: number): void {
  dark.value = k;
  for (const [to, name] of pairs) (to.value as Color).copy(DAY[name] as Color).lerp(NIGHT[name] as Color, k);
  const s = look.uShadeInk.value; s.set(DAY.ink[0] + (NIGHT.ink[0] - DAY.ink[0]) * k, DAY.ink[1] + (NIGHT.ink[1] - DAY.ink[1]) * k, DAY.ink[2] + (NIGHT.ink[2] - DAY.ink[2]) * k, 0);
  look.uGrade.value.set(1.12 + 0.05 * k, 1.05, 0.14 + 0.26 * k, 1);
}
export function daylight(): void { look.uKey.value.set(...KEY); look.uHaze.value.set(0.0075, 26, 0.45); look.uLightTint.value.setRGB(1.03, 1, 0.96); shine(0); }
