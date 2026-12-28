/** The folded silver fans and jewel cuts recur on the stage, both mirrors and Copycat. */
import type { V3 } from "../../../contract.ts";
import type { Sewing, Style } from "../felt/shape.ts";

/** One flat piece. Keep each edge independent so the bevels break up the reflected image. */
export function facet(on: Sewing, a: V3, b: V3, c: V3, d: V3, style: Style): void {
  on.surface(1, 1, (u, v) => {
    const lerp = (j: number) => (1 - v) * (a[j] + (b[j] - a[j]) * u) + v * (d[j] + (c[j] - d[j]) * u);
    return { p: [lerp(0), lerp(1), lerp(2)], m: [u, v] };
  }, style, [0, 0, 0], true);
}

/** Pleated blades. A dark inset leaves a border of brass around each one. */
export function fan(on: Sewing, radius: number, rim: Style, dark: Style, foil: Style, many = 7): void {
  for (let i = 0; i < many; i++) {
    const mid = i - (many - 1) / 2, step = 2.28 / many;
    const ray = (q: number, far: number, depth: number): V3 => {
      const a = (mid + q) * step, r = radius * far * (1 - Math.abs(mid) * 0.085);
      return [Math.sin(a) * r, Math.cos(a) * r, radius * depth];
    };
    facet(on, ray(-.50, .04, 0), ray(.50, .04, 0), ray(.50, 1, 0), ray(-.50, 1, 0), rim);
    for (const f of [-1, 1]) {
      facet(on, ray(0, .12, .03), ray(f * .38, .12, .02), ray(f * .38, .91, .02), ray(0, .91, .095), f === 1 ? dark : foil);
    }
  }
}
