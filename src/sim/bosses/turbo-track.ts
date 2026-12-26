import { dirX, dirZ, headingOf } from "../math.ts";

/**
 * The race track. Rules and picture read the same one: a loop with round corners that he drives clockwise (seen from above), and two side roads.
 * A place on it is `s`, meters from the left end of the far straight.
 */
export const LOOP = { w: 14.5, z0: -8.5, z1: 9.5, r: 6.5 };
/** Half the width of the road. */
export const ROAD = 1.45;
const LONG = 2 * (LOOP.w - LOOP.r);
const SHORT = LOOP.z1 - LOOP.z0 - 2 * LOOP.r;
const BEND = (Math.PI / 2) * LOOP.r;
export const LAP = 2 * LONG + 2 * SHORT + 4 * BEND;

export type On = { x: number; z: number; heading: number };
/** Four times a straight and the corner after it. */
const PIECES = [
  { x: -LOOP.w + LOOP.r, z: LOOP.z0, h: Math.PI / 2, long: LONG },
  { x: LOOP.w, z: LOOP.z0 + LOOP.r, h: Math.PI, long: SHORT },
  { x: LOOP.w - LOOP.r, z: LOOP.z1, h: -Math.PI / 2, long: LONG },
  { x: -LOOP.w, z: LOOP.z1 - LOOP.r, h: 0, long: SHORT },
];
export const around = (s: number) => ((s % LAP) + LAP) % LAP;

export function onLoop(s: number, out: On): On {
  let left = around(s);
  for (const p of PIECES) {
    const x = dirX(p.h);
    const z = dirZ(p.h);
    if (left <= p.long) {
      out.x = p.x + x * left;
      out.z = p.z + z * left;
      out.heading = p.h;
      return out;
    }
    left -= p.long;
    if (left <= BEND) {
      const a = left / LOOP.r;
      // The middle of the corner is on his right.
      const mx = p.x + x * p.long - z * LOOP.r;
      const mz = p.z + z * p.long + x * LOOP.r;
      out.x = mx + dirX(p.h - Math.PI / 2 + a) * LOOP.r;
      out.z = mz + dirZ(p.h - Math.PI / 2 + a) * LOOP.r;
      out.heading = p.h + a;
      return out;
    }
    left -= BEND;
  }
  return onLoop(0, out);
}
const probe: On = { x: 0, z: 0, heading: 0 };
/** The place on the loop that is nearest to this one. */
export function nearest(x: number, z: number): number {
  let best = 0;
  let far = Infinity;
  for (let s = 0; s < LAP; s += 0.5) {
    onLoop(s, probe);
    const d = (probe.x - x) ** 2 + (probe.z - z) ** 2;
    if (d >= far) continue;
    far = d;
    best = s;
  }
  return best;
}

type P = readonly [number, number];
export type Fork = {
  /** Where the side road leaves the loop. */
  s: number;
  /** The switch with its big arrow, beside the road. */
  at: P;
  /** The side road, as one bent line. */
  road: readonly [P, P, P, P];
  /** Where he lies on his roof after it. */
  lies: P;
  /** The ramp before it: where he takes off, and where he lands. */
  ramp: readonly [number, number];
};
/** 0: into the wall of tires in the middle. 1: straight on into the car wash. */
export const FORKS: readonly [Fork, Fork] = [
  { s: 3.5, at: [-4.6, -6.1], road: [[-4.5, -8.5], [0.2, -8.5], [1.6, -7.2], [1.6, -2.6]], lies: [-2.2, -2.6], ramp: [0.6, 7.4] },
  { s: 16, at: [7.9, -6.1], road: [[8, -8.5], [10, -8.5], [12, -8.5], [14.6, -8.5]], lies: [10.8, -5.2], ramp: [12.6, 19.6] },
];
/** Along a side road, k from 0 to 1. */
export function onRoad(f: Fork, k: number, out: On): On {
  const [a, b, c, d] = f.road;
  const q = 1 - k;
  const at = (i: 0 | 1) => q * q * q * a[i] + 3 * q * q * k * b[i] + 3 * q * k * k * c[i] + k * k * k * d[i];
  const to = (i: 0 | 1) => q * q * (b[i] - a[i]) + 2 * q * k * (c[i] - b[i]) + k * k * (d[i] - c[i]);
  out.x = at(0);
  out.z = at(1);
  out.heading = headingOf(to(0), to(1));
  return out;
}
export const roadLong = FORKS.map((f) => {
  let long = 0;
  const a: On = { x: f.road[0][0], z: f.road[0][1], heading: 0 };
  for (let i = 1; i <= 40; i++) {
    const { x, z } = a;
    onRoad(f, i / 40, a);
    long += Math.hypot(a.x - x, a.z - z);
  }
  return long;
});
