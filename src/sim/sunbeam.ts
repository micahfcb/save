import type { V3 } from "../contract.ts";
import { ICE_SHADOW_R, SCOOP_STANDS, SUN_BEAM, SUN_MIRRORS } from "../worlds/sundae.ts";
import { dirX, dirZ, headingOf, hyp } from "./math.ts";
import { at } from "./world.ts";

const RAY_EDGE = 20;
export const MIRROR_HALF = 0.75;
const SCOOP_R = 1.08;
const MISS = [-0.65, 0, 0.74];
const toward = (from: V3, to: V3) => headingOf(to[0] - from[0], to[2] - from[2]);

/** N bisects the reversed incoming and reflected outgoing directions. */
export function mirrorNormal(i: number, angle: number): number {
  const origin = SUN_MIRRORS[i];
  const incoming = toward(i ? SUN_MIRRORS[i - 1] : SUN_BEAM, origin);
  const outgoing = toward(origin, SUN_MIRRORS[i + 1] ?? SCOOP_STANDS[2]) + MISS[angle];
  return headingOf(dirX(outgoing) - dirX(incoming), dirZ(outgoing) - dirZ(incoming));
}
function intersection(x: number, z: number, dx: number, dz: number, center: V3, r: number): number {
  const vx = center[0] - x, vz = center[2] - z;
  const projected = vx * dx + vz * dz, normal = vx * dz - vz * dx;
  if (Math.abs(normal) >= r || projected <= 0.02) return Infinity;
  return Math.max(0.02, projected - Math.sqrt(r * r - normal * normal));
}

/** Where a ray meets the face of a mirror, within the width of its glass. */
function mirrorContact(x: number, z: number, dx: number, dz: number, i: number, angle: number): number {
  const p = SUN_MIRRORS[i], normal = mirrorNormal(i, angle), nx = dirX(normal), nz = dirZ(normal);
  const through = dx * nx + dz * nz;
  if (Math.abs(through) < 1e-8) return Infinity;
  const distance = ((p[0] - x) * nx + (p[2] - z) * nz) / through;
  if (distance <= 0.02) return Infinity;
  const alongGlass = (z + dz * distance - p[2]) * nx - (x + dx * distance - p[0]) * nz;
  return Math.abs(alongGlass) <= MIRROR_HALF ? distance : Infinity;
}

export type Beam = { points: V3[]; mirrors: number[]; hit: boolean; shadow: boolean };

/** Trace the one live ray. Closest optical contact wins, including the moving cloud shadow. */
export function traceSun(stage: number, angles: readonly number[], target: V3, cloud?: V3): Beam {
  let [x, y, z] = SUN_BEAM, dx = 1, dz = 0, last = -1;
  const points = [at(SUN_BEAM)], mirrors: number[] = [];
  for (let bounce = 0; bounce <= SUN_MIRRORS.length; bounce++) {
    const projected = x * dx + z * dz, tangential = x * dz - z * dx;
    let distance = Math.sqrt(RAY_EDGE ** 2 - tangential ** 2) - projected;
    const targetDistance = intersection(x, z, dx, dz, target, SCOOP_R);
    const shadowDistance = cloud ? intersection(x, z, dx, dz, cloud, ICE_SHADOW_R) : Infinity;
    let next = -1;
    for (let i = 0; i < stage; i++) {
      if (i === last || mirrors.includes(i)) continue;
      const d = mirrorContact(x, z, dx, dz, i, angles[i]);
      if (d >= distance) continue;
      next = i;
      distance = d;
    }
    const stop = Math.min(targetDistance, shadowDistance);
    if (stop < distance) {
      points.push([x + dx * stop, y, z + dz * stop]);
      return { points, mirrors, hit: targetDistance < shadowDistance, shadow: shadowDistance <= targetDistance };
    }
    if (next < 0 || bounce === SUN_MIRRORS.length) {
      points.push([x + dx * distance, y, z + dz * distance]);
      break;
    }
    x += dx * distance;
    z += dz * distance;
    const normal = mirrorNormal(next, angles[next]), nx = dirX(normal), nz = dirZ(normal);
    const dot = dx * nx + dz * nz;
    dx -= 2 * dot * nx;
    dz -= 2 * dot * nz;
    const len = hyp(dx, dz);
    dx /= len;
    dz /= len;
    points.push([x, y, z]);
    mirrors.push(next);
    last = next;
  }
  return { points, mirrors, hit: false, shadow: false };
}
