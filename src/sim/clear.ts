import { STEP } from "../contract.ts";
import type { Bulk } from "./bosses/boss.ts";
import { cast, isFree, pushOut } from "./ground.ts";
import { TAU, dirX, dirZ, hyp } from "./math.ts";
import { CROOK_R, HERO } from "./tuning.ts";
import { units, type Body, type World } from "./world.ts";

/** Nobody stays inside a boss, where the picture cannot show him. Whoever is in there slides out within a few steps. */

/** Metres per second. Fast enough to be out in 0.2 s, slow enough to be seen as a slide. */
const SLIDE = 14;
const HELD = new Set(["carried", "flying", "jailed", "catchAndSlam"]);
/** Whoever is this far behind the middle leaves by the back. */
const BEHIND = -0.55;
/** Rings of places that are tried when the short way out is shut. */
const TRY = { first: 0.5, step: 0.4, last: 5, around: 16 };

export function stepClear(w: World): void {
  const bulks = w.boss!.bulks(w);
  if (!bulks.length) return;
  for (const u of units(w)) {
    if (HELD.has(u.act)) continue;
    const b = bulks.find((k) => within(k, u.pos[0], u.pos[2]));
    if (b) slide(w, u, b, bulks, u.side === "hero" ? HERO.r : CROOK_R);
  }
}
function within(b: Bulk, px: number, pz: number): boolean {
  const x = px - b.x;
  const z = pz - b.z;
  if (b.half === 0) return hyp(x, z) < b.front - 1e-6;
  const fx = dirX(b.heading);
  const fz = dirZ(b.heading);
  const f = x * fx + z * fz;
  return Math.abs(z * fx - x * fz) < b.half && f < b.front - 1e-6 && f > -b.back + 1e-6;
}

/** Seconds. A wall that walks sideways would catch whoever steps just past its end again and again: the way out has to be free this much later too. */
const SOON = 0.35;

const to = { x: 0, z: 0 };
/** The short way out of this one: the front, the back, or away from the middle. */
function exit(b: Bulk, px: number, pz: number, front: boolean): void {
  const x = px - b.x;
  const z = pz - b.z;
  const fx = dirX(b.heading);
  const fz = dirZ(b.heading);
  if (b.half === 0) {
    const d = hyp(x, z);
    to.x = b.x + (d > 0.05 ? x / d : fx) * b.front;
    to.z = b.z + (d > 0.05 ? z / d : fz) * b.front;
    return;
  }
  const f = x * fx + z * fz;
  const go = front ? b.front - f : -b.back - f;
  to.x = px + fx * go;
  to.z = pz + fz * go;
}
/** Free ground, outside of all of them, and no wall on the way. */
function open(w: World, u: Body, bulks: readonly Bulk[], r: number): boolean {
  if (!isFree(w.ground, to.x, to.z, r - 0.02) || bulks.some((b) => within(b, to.x, to.z))) return false;
  const dx = to.x - u.pos[0];
  const dz = to.z - u.pos[2];
  const d = hyp(dx, dz);
  return d < 1e-3 || cast(w.ground, u.pos[0], u.pos[2], dx / d, dz / d, d, r - 0.03, "walk") >= d - 0.05;
}
function wayOut(w: World, u: Body, b: Bulk, bulks: readonly Bulk[], r: number): void {
  const x = u.pos[0];
  const z = u.pos[2];
  const front = (x - b.x) * dirX(b.heading) + (z - b.z) * dirZ(b.heading) > BEHIND;
  exit(b, x, z, front);
  if (open(w, u, bulks, r)) return;
  const v = w.state.boss!.vel;
  const walks = b.half > 0 && hyp(v[0], v[2]) > 1;
  for (let later = walks ? SOON : 0; later >= 0; later -= SOON) {
    for (let d = TRY.first; d < TRY.last; d += TRY.step) {
      for (let k = 0; k < TRY.around; k++) {
        const h = b.heading + (k * TAU) / TRY.around;
        to.x = x + dirX(h) * d;
        to.z = z + dirZ(h) * d;
        if (later > 0 && bulks.some((o) => within(o, to.x - v[0] * later, to.z - v[2] * later))) continue;
        if (open(w, u, bulks, r)) return;
      }
    }
  }
  exit(b, x, z, front);
}

function slide(w: World, u: Body, b: Bulk, bulks: readonly Bulk[], r: number): void {
  wayOut(w, u, b, bulks, r);
  const dx = to.x - u.pos[0];
  const dz = to.z - u.pos[2];
  const d = hyp(dx, dz);
  if (d < 1e-6) return;
  // What he walked against it does not count, nor what the boss walked over him.
  const m = u.mind;
  const into = Math.min(0, (m.vx * dx + m.vz * dz) / d);
  const v = w.state.boss!.vel;
  const go = Math.min(1, ((SLIDE - into + hyp(v[0], v[2])) * STEP) / d);
  u.pos[0] += dx * go;
  u.pos[2] += dz * go;
  pushOut(w.ground, u.pos, r);
  // Whoever walks against it slides along it.
  m.vx -= (into * dx) / d;
  m.vz -= (into * dz) / d;
}
