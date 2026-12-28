import type { Boss, V3 } from "../../contract.ts";
import { headingOf, hyp, wrap } from "../math.ts";

/**
 * The bakery line of Donut Drive: three machines before Dough Don. Whoever stands on the other side of him and kicks rolls him in: he always rolls away from the kick.
 * Rules, picture, signs and test players read the same places here.
 */
export const HOME: V3 = [0, 0, 3];
/** The places: left, middle, right. The box always stands in the middle. */
export const SLOTS: readonly V3[] = [[-8.4, 0, -2.8], [0, 0, -7.2], [8.4, 0, -2.8]];
export const GLAZE = 0, SPRINKLE = 1, BOX = 2;
/** For each stage: the place of glaze, sprinkles and box, and the order in which he has to go through. */
export const AT: readonly (readonly number[])[] = [[0, 2, 1], [0, 2, 1], [2, 0, 1]];
export const ORDER: readonly (readonly number[])[] = [[GLAZE, BOX], [GLAZE, SPRINKLE, BOX], [GLAZE, SPRINKLE, BOX]];
/** So exactly a kick has to point at a machine. Neighbours are 38 degrees apart, so before the machines he nearly always meets one. */
export const CONE = 0.44;
/** From here a kick sends him right into the machine: so far behind him. */
export const BEHIND = 3.3;

export type Machine = NonNullable<Boss["parts"]>[number];
/** Which machine he needs next. */
export const wantedOf = (b: Boss) => ORDER[b.stage - 1][Math.min(b.x.step, ORDER[b.stage - 1].length - 1)];
/** The machine that lies in this direction, or -1. */
export function machineAt(b: Boss, heading: number): number {
  let best = -1;
  let off = CONE;
  b.parts!.forEach((m, i) => {
    const o = Math.abs(wrap(headingOf(m.pos[0] - b.pos[0], m.pos[2] - b.pos[2]) - heading));
    if (o < off) {
      off = o;
      best = i;
    }
  });
  return best;
}
const spot: V3 = [0, 0, 0];
/** Where to stand for a kick into this machine. The next call overwrites it. */
export function behind(b: Boss, i: number, far = BEHIND): V3 {
  const m = b.parts![i].pos;
  const x = b.pos[0] - m[0];
  const z = b.pos[2] - m[2];
  const d = hyp(x, z) || 1;
  spot[0] = b.pos[0] + (x / d) * far;
  spot[2] = b.pos[2] + (z / d) * far;
  return spot;
}
