/**
 * The light of the beginning. At first there is nothing, and nothing is white. With each big bang the space around becomes darker, deeper and more colorful, until all galaxies are there.
 * `born`: 0 the white nothing, 0.25 the glow right after the bang, 0.5 violet clouds, 0.75 deep night with a galaxy, 1 everything.
 */
import { Color, type Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { look } from "../../kit.ts";

const long = Math.hypot(-0.42, 0.8, 0.5);
/** Toward the light, for everything that it falls on. */
export const KEY: V3 = [-0.42 / long, 0.8 / long, 0.5 / long];

type RGB = readonly [number, number, number];
type Mood = { key: RGB; up: RGB; down: RGB; front: RGB; rim: RGB; haze: RGB; hazeKey: RGB; far: number; low: RGB; high: RGB; shade: RGB; grade: RGB; ink: RGB };
const MOODS: readonly Mood[] = [
  { key: [1.02, 0.98, 0.96], up: [0.62, 0.64, 0.70], down: [0.50, 0.46, 0.50], front: [0.20, 0.20, 0.21], rim: [0.50, 0.54, 0.66], haze: [0.80, 0.80, 0.86], hazeKey: [0.94, 0.88, 0.88], far: 0.012, low: [0.86, 0.84, 0.90], high: [0.96, 0.96, 1.0], shade: [0.98, 0.97, 1.04], grade: [1.12, 1.06, 0.10], ink: [0.16, 0.12, 0.26] },
  { key: [1.42, 1.12, 0.98], up: [0.62, 0.40, 0.62], down: [0.46, 0.20, 0.30], front: [0.32, 0.27, 0.30], rim: [1.3, 0.72, 0.86], haze: [0.40, 0.12, 0.20], hazeKey: [0.8, 0.36, 0.22], far: 0.007, low: [1.0, 0.46, 0.40], high: [0.34, 0.12, 0.42], shade: [0.98, 0.95, 1.05], grade: [1.12, 1.05, 0.18], ink: [0.09, 0.02, 0.12] },
  { key: [1.36, 1.20, 1.18], up: [0.42, 0.38, 0.80], down: [0.30, 0.18, 0.42], front: [0.34, 0.32, 0.38], rim: [0.86, 0.72, 1.4], haze: [0.12, 0.055, 0.26], hazeKey: [0.30, 0.12, 0.34], far: 0.007, low: [0.62, 0.32, 0.72], high: [0.12, 0.09, 0.36], shade: [0.95, 0.96, 1.08], grade: [1.12, 1.05, 0.22], ink: [0.03, 0.01, 0.10] },
  { key: [1.32, 1.24, 1.26], up: [0.28, 0.38, 0.76], down: [0.16, 0.16, 0.40], front: [0.36, 0.36, 0.42], rim: [0.52, 0.92, 1.5], haze: [0.08, 0.12, 0.36], hazeKey: [0.22, 0.34, 0.60], far: 0.010, low: [0.26, 0.36, 0.76], high: [0.05, 0.06, 0.24], shade: [0.94, 0.97, 1.08], grade: [1.12, 1.05, 0.24], ink: [0.015, 0.01, 0.08] },
  { key: [1.50, 1.36, 1.22], up: [0.34, 0.40, 0.80], down: [0.22, 0.17, 0.42], front: [0.38, 0.37, 0.42], rim: [0.86, 0.98, 1.4], haze: [0.12, 0.13, 0.40], hazeKey: [0.50, 0.36, 0.56], far: 0.009, low: [0.42, 0.38, 0.78], high: [0.07, 0.07, 0.28], shade: [0.96, 0.97, 1.06], grade: [1.14, 1.05, 0.22], ink: [0.015, 0.01, 0.08] },
];
const a = new Color(), b = new Color();
/** Writes the light of this moment into `look`. */
export function lightOf(born: number): void {
  const at = Math.max(0, Math.min(1, born)) * (MOODS.length - 1), i = Math.min(MOODS.length - 2, Math.floor(at)), k = at - i, p = MOODS[i], q = MOODS[i + 1];
  const mix = (to: Color, n: "key" | "up" | "down" | "front" | "rim" | "haze" | "hazeKey" | "low" | "high" | "shade") => to.copy(a.setRGB(...p[n])).lerp(b.setRGB(...q[n]), k);
  (look.uKey.value as Vector3).set(...KEY); mix(look.uKeyColor.value, "key"); mix(look.uFillUp.value, "up"); mix(look.uFillDown.value, "down"); mix(look.uFront.value, "front"); mix(look.uRimColor.value, "rim"); mix(look.uHazeColor.value, "haze"); mix(look.uHazeKey.value, "hazeKey"); mix(look.uSkyLow.value, "low"); mix(look.uSkyHigh.value, "high"); mix(look.uShadeTint.value, "shade");
  const of = (n: "grade" | "ink", j: number) => p[n][j] + (q[n][j] - p[n][j]) * k; look.uHaze.value.set(p.far + (q.far - p.far) * k, 34, 0.42); look.uLightTint.value.setRGB(1.02, 1, 0.98); look.uGrade.value.set(of("grade", 0), of("grade", 1), of("grade", 2), 1); look.uShadeInk.value.set(of("ink", 0), of("ink", 1), of("ink", 2), 0);
}
