import type { Aim, V3 } from "../contract.ts";
import { cast, met, type Ground } from "./ground.ts";
import { dirX, dirZ, headingOf, wrap, hyp } from "./math.ts";
import { TOSS } from "./tuning.ts";

/**
 * Where a thrown crook goes. This file alone knows it: the drawn line and the throw use the same path.
 * A goal pulls the line to its middle while the turning hero points near it.
 */
export type Goal = {
  kind: "jail" | "bounce" | "partner";
  heading: number;
  /** The line is pulled within this angle to each side. */
  half: number;
  /** Way from the hero to the goal. */
  points: V3[];
  n: number;
};
export type AimWorld = { ground: Ground; throwHelp: number; partner: V3 | null; /** Crooks that stop a throw without a goal. */ hits: (x: number, z: number, dx: number, dz: number, max: number) => number };

/** Reused in every step, because this runs while somebody spins. */
const pool: Goal[] = Array.from({ length: 14 }, () => ({ kind: "jail", heading: 0, half: 0, points: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], n: 0 }));
const goals = { list: pool, n: 0 };

const put = (p: V3, x: number, z: number) => {
  p[0] = x;
  p[2] = z;
};
/** How far inside the door a throw ends. */
const INSIDE = 1.6;

/** A clear line from (x, z) through the door? Tries the middle first, then both halves. Returns the offset, or null. */
function throughDoor(g: Ground, x: number, z: number): number | null {
  const d = g.door;
  const front = (x - d.x) * d.nx + (z - d.z) * d.nz;
  if (front < 0.8) return null;
  for (const o of [0, 0.5, -0.5]) {
    const off = o * d.half;
    const tx = d.x - d.nz * off;
    const tz = d.z + d.nx * off;
    const dx = tx - x;
    const dz = tz - z;
    const l = hyp(dx, dz);
    // Too flat: he would scrape along the front.
    if (front / l < 0.3) continue;
    // Up to where he touches the plane of the door.
    const way = l - (TOSS.r * l) / front - 0.1;
    if (cast(g, x, z, dx / l, dz / l, way, TOSS.r, "toss") >= way - 1e-6) return off;
  }
  return null;
}

/** All goals from here. The result is reused by the next call. */
export function goalsFrom(a: AimWorld, x: number, z: number): { list: Goal[]; n: number } {
  const g = a.ground;
  const d = g.door;
  let used = 0;
  const off = throughDoor(g, x, z);
  if (off !== null) {
    const o = pool[used++];
    o.kind = "jail";
    const tx = d.x - d.nz * off;
    const tz = d.z + d.nx * off;
    const l = hyp(tx - x, tz - z);
    const front = ((x - d.x) * d.nx + (z - d.z) * d.nz) / l;
    o.heading = headingOf(tx - x, tz - z);
    o.half = a.throwHelp + Math.atan2(d.half * 0.7 * front, l);
    put(o.points[0], x, z);
    put(o.points[1], tx - d.nx * INSIDE, tz - d.nz * INSIDE);
    o.n = 2;
  }
  if (a.partner) {
    const dx = a.partner[0] - x;
    const dz = a.partner[2] - z;
    const l = hyp(dx, dz);
    if (l > 3.5 && l < TOSS.reach && cast(g, x, z, dx / l, dz / l, l, TOSS.r, "toss") >= l - 1e-6) {
      const o = pool[used++];
      o.kind = "partner";
      o.heading = headingOf(dx, dz);
      o.half = a.throwHelp * 0.75 + Math.atan2(0.6, l);
      put(o.points[0], x, z);
      put(o.points[1], a.partner[0], a.partner[2]);
      o.n = 2;
    }
  }
  for (const b of g.walls) {
    if (b.off) continue;
    for (let side = -1; side <= 1; side += 2) {
      const nx = b.fx * side;
      const nz = b.fz * side;
      // The plane that the middle of the crook touches.
      const px = b.x + nx * (b.hd + TOSS.r);
      const pz = b.z + nz * (b.hd + TOSS.r);
      const from = (x - px) * nx + (z - pz) * nz;
      const door = (d.x - px) * nx + (d.z - pz) * nz;
      if (from < 0.6 || door < 0.6) continue;
      // Mirror the door in the wall and look at it through the wall.
      const t = from / (from + door);
      const mx = d.x - 2 * door * nx;
      const mz = d.z - 2 * door * nz;
      const hx = x + (mx - x) * t;
      const hz = z + (mz - z) * t;
      const across = (hx - b.x) * -b.fz + (hz - b.z) * b.fx;
      if (Math.abs(across) > b.hw - 0.1) continue;
      const l1 = hyp(hx - x, hz - z);
      const l2 = hyp(d.x - hx, d.z - hz);
      if (l1 + l2 > TOSS.reach || l1 < 1.5) continue;
      const free = cast(g, x, z, (hx - x) / l1, (hz - z) / l1, l1 + 1, TOSS.r, "toss");
      if (met.block !== b || free < l1 - 0.3) continue;
      const door2 = throughDoor(g, hx, hz);
      if (door2 === null) continue;
      const tx = d.x - d.nz * door2;
      const tz = d.z + d.nx * door2;
      if (used >= pool.length) break;
      const o = pool[used++];
      o.kind = "bounce";
      o.heading = headingOf(hx - x, hz - z);
      o.half = a.throwHelp * 0.75 + Math.atan2(0.8, l1);
      put(o.points[0], x, z);
      put(o.points[1], hx, hz);
      put(o.points[2], tx - d.nx * INSIDE, tz - d.nz * INSIDE);
      o.n = 3;
    }
  }
  goals.n = used;
  return goals;
}
export const createAim = (): Aim => ({ heading: 0, power: 0, path: [], lock: null });

/** Fills `aim` for a hero who points to `heading` with this power. */
export function aimAt(a: AimWorld, x: number, z: number, heading: number, power: number, aim: Aim): Aim {
  aim.heading = heading;
  aim.power = power;
  aim.lock = null;
  if (power >= 1) {
    const { list, n } = goalsFrom(a, x, z);
    let best = 1;
    let pick: Goal | null = null;
    for (let i = 0; i < n; i++) {
      const off = Math.abs(wrap(heading - list[i].heading)) / list[i].half;
      if (off < best) {
        best = off;
        pick = list[i];
      }
    }
    if (pick) {
      aim.lock = pick.kind;
      write(aim, pick.points, pick.n);
      return aim;
    }
  }
  fly(a, x, z, heading, power >= 1 ? TOSS.miss : TOSS.weak, aim);
  return aim;
}

const corners: V3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
/** A throw without a goal: straight on, off springy walls, until the first thing that stops him. */
function fly(a: AimWorld, x: number, z: number, heading: number, far: number, aim: Aim): void {
  let dx = dirX(heading);
  let dz = dirZ(heading);
  let left = far;
  let n = 1;
  put(corners[0], x, z);
  while (left > 0.01 && n < corners.length) {
    const free = cast(a.ground, x, z, dx, dz, left, TOSS.r, "toss");
    const wall = free < left && met.block !== null && met.block.bouncy;
    const nx = met.nx;
    const nz = met.nz;
    const hit = a.hits(x, z, dx, dz, free);
    const go = Math.min(free, hit);
    x += dx * go;
    z += dz * go;
    put(corners[n++], x, z);
    left -= go;
    if (hit < free || !wall) break;
    const into = dx * nx + dz * nz;
    dx -= 2 * into * nx;
    dz -= 2 * into * nz;
    x += nx * 0.02;
    z += nz * 0.02;
  }
  write(aim, corners, n);
}
function write(aim: Aim, points: V3[], n: number): void {
  while (aim.path.length < n) aim.path.push([0, 0, 0]);
  aim.path.length = n;
  for (let i = 0; i < n; i++) {
    aim.path[i][0] = points[i][0];
    aim.path[i][1] = 0;
    aim.path[i][2] = points[i][2];
  }
}
/** Angle between two goals seen from here, for choosing where the partner waits. */
export const apart = (x: number, z: number, ax: number, az: number, bx: number, bz: number) =>
  Math.abs(wrap(headingOf(ax - x, az - z) - headingOf(bx - x, bz - z)));
