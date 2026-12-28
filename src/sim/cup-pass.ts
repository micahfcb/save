import type { V3 } from "../contract.ts";
import { CUP_GATE_HALF, CUP_LANES } from "../worlds/cupnight.ts";
import { clamp } from "./math.ts";

/** The pass crosses the center line some fraction of the way from the holder to the receiver. */
export function cupCrossing(from: V3, to: V3): number | null {
  if (from[0] * to[0] >= 0) return null;
  const k = -from[0] / (to[0] - from[0]);
  return from[2] + (to[2] - from[2]) * k;
}
export function throughGate(from: V3, to: V3, z: number): boolean {
  const cross = cupCrossing(from, to);
  return cross !== null && Math.abs(cross - z) <= CUP_GATE_HALF;
}
/** An attainable point in the holder's lane with a straight line through the gate. */
export function cupLine(from: V3, to: V3, gate: number): V3 {
  const k = -from[0] / (to[0] - from[0]);
  const z = (gate - to[2] * k) / (1 - k);
  return [from[0], 0, clamp(z, CUP_LANES.near, CUP_LANES.far)];
}
