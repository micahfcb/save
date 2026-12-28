/** The shape of a spool of plastic, lying down: its axle points up, and its upper side shows the sign of its color. Used by the place and by the professor. */
import type { Sewing } from "../felt/shape.ts";

export const SPOOL_R = 0.72;
/** `m` of a cheek is the place on it, from -1 to 1. Its rim has 2. */
export function drawSpool(on: Sewing, sides: number, style: (is: "cheek" | "wound") => { is: number; dye: readonly number[]; extra: number }): void {
  const cheek = style("cheek"), wound = style("wound"), high = 0.24;
  on.lathe([[0.56, -high], [0.60, -high * 0.5], [0.60, high * 0.5], [0.56, high]], sides, wound);
  for (const s of [1, -1]) {
    on.surface(sides, 2, (u, v) => { const a = u * 6.2832, r = 0.02 + (SPOOL_R - 0.02) * v; return { p: [Math.sin(a) * r, s * (high + 0.07), Math.cos(a) * r], m: [Math.sin(a) * r / SPOOL_R * 1.02, -Math.cos(a) * r / SPOOL_R * 1.02] }; }, cheek, [0, 0, 0]);
    on.surface(sides, 1, (u, v) => { const a = u * 6.2832; return { p: [Math.sin(a) * SPOOL_R, s * (high + 0.07 * v), Math.cos(a) * SPOOL_R], m: [2, 2] }; }, cheek, [0, 0, 0]);
  }
}
