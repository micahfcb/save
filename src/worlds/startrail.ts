import type { Boss, V3 } from "../contract.ts";

/** The loose end of each glowing belt follows a different arc through the cups. */
export const starCount = (b: Boss) => b.stage === 1 ? 3 : 4;
export const STAR_REACH = 1.65;
export function trailPoint(b: Boss, i: number, out: V3 = [0, 0, 0]): V3 {
  const heading = b.x.firstStar + (b.stage === 1 ? 1 : -1) * i * Math.PI / 3;
  const radius = 4.65;
  out[0] = b.pos[0] + Math.sin(heading) * radius;
  out[1] = 0;
  out[2] = b.pos[2] - Math.cos(heading) * radius;
  return out;
}
