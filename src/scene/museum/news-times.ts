/** The paper plane that brings new pictures (news.ts): its seconds and its way. Pure numbers, so the sound and the tests can read them too. Meters are from the place of the first new picture. */
import type { V3 } from "../../contract.ts";

/** It comes from the left along the wall, flies one circle that leads close past the camera, throws the parcels off when it passes the wall again, and is gone on the right. */
const IN = 0.15, PASS = 0.95, ROUND = 2.3, BACK = PASS + ROUND;
/** So long after the plane a parcel hangs on its string, and so much longer the next one. */
const TOW = 0.2, EACH = 0.17, FALL = 0.46;
export const NEWS = {
  in: IN, pass: PASS, back: BACK, fall: FALL,
  /** The first parcel hangs, and the number is there. From here on a press opens the parcels. */
  sign: BACK + TOW - 0.1 + FALL,
  /** Without a press they open so long after the number. */
  wait: 2,
  /** So long after that everything is over, and so long a parcel needs to open. */
  look: 1.35, open: 0.7,
  /** From this second on a press goes to the number. */
  skip: 0.4,
  /** So many parcels hang on the string. More of them come out of nowhere at their place, but hardly anybody sees that. */
  tow: 3,
} as const;

export type Way = { /** Half of the circle along the wall and into the room, and how far from the wall its middle is. */ wide: number; deep: number; middle: number };
/** `tall`: an upright screen shows less of the wall, and its camera is far away. */
export const wayFor = (tall: boolean): Way => (tall ? { wide: 2.3, deep: 3.2, middle: 5.4 } : { wide: 4, deep: 2.15, middle: 4.55 });

/** How much faster it is at both ends, in meters for each second twice. */
const RUSH = 8;
/** Where the plane is at second `t`. */
export function flyAt(t: number, way: Way): V3 {
  const speed = way.wide * Math.PI * 2 / ROUND, wall = way.middle - way.deep;
  if (t <= PASS) { const k = PASS - t; return [-(speed * k + RUSH * k * k), 3.1 + 1.4 * k * k, wall]; }
  if (t >= BACK) { const k = t - BACK; return [speed * k + RUSH * k * k, 3.1 + 2.2 * k * k, wall]; }
  const a = (t - PASS) / ROUND * Math.PI * 2; return [way.wide * Math.sin(a), 3.1 - 0.55 * (1 - Math.cos(a)), way.middle - way.deep * Math.cos(a)];
}
/** Where it looks, how far its nose is up, and how much it leans into the circle. 0 looks at the wall, a quarter turn to the right. */
export function poseAt(t: number, way: Way): { heading: number; pitch: number; lean: number } {
  const a = flyAt(t - 0.01, way), b = flyAt(t + 0.01, way), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], k = Math.max(0, Math.min(1, (t - PASS + 0.15) / 0.5)) * Math.max(0, Math.min(1, (BACK + 0.15 - t) / 0.5));
  // Dip the near wing on the close pass so both riders show above the fold.
  const dip = Math.max(0, Math.cos((t - (PASS + BACK) / 2) * Math.PI * 2 / ROUND));
  return { heading: Math.atan2(dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) * 0.8, lean: (0.42 - 0.68 * dip * dip) * k * k * (3 - 2 * k) };
}
/** When the plane passes the place `x` meters to the right for the second time. */
export function passes(x: number, way: Way): number { const speed = way.wide * Math.PI * 2 / ROUND, k = (-speed + Math.sqrt(speed * speed + 4 * RUSH * Math.abs(x))) / (2 * RUSH); return x < 0 ? BACK - Math.asin(Math.min(1, -x / way.wide)) / (Math.PI * 2) * ROUND : BACK + k; }
/** The second when parcel `i` (from 0 on) leaves its string for the place `x` meters to the right. It hangs on the wall FALL later. */
export const leaves = (i: number, x: number, way: Way): number => passes(x, way) + TOW + Math.min(i, NEWS.tow - 1) * EACH - 0.1;
/** So long after the plane parcel `i` follows it. */
export const behind = (i: number): number => TOW + i * EACH;
/** The two children jump off the plane where they stand beside a picture. */
export const HOP = { long: 0.55, at: [[-2.45, 0.2, 1.1], [2.45, 0.3, 1]] as V3[] };
