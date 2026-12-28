import { STEP, type Boss, type Unit, type V3 } from "../../contract.ts";
import { clamp, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { active, type Body, type World } from "../world.ts";

/**
 * The planets of the park, for the boss and for the waves. Each one lies on its own orbit and can only roll along it. Whoever walks against it from behind rolls it, and is led round the bend with it.
 * On each orbit there is a cup, all in one row: the lane. A planet that reaches its cup is home and floats up.
 *
 * PART. `pos` its middle on the ground, `heading` how far it has rolled along its orbit in radians (clockwise from above, for the picture). act:
 *   "loose"  it lies there and can be rolled
 *   "home"   it floats over its cup. `t` seconds since
 *   "out"    it rolls by itself to another place, in `dur`
 * X, with the number of the orbit at the end: a0 its angle seen from the middle (a heading), v0 its speed in meters per second, f0 and g0 from where to where it rolls when it is "out".
 */
export const PARK = { x: 0, z: -1 };
/** From the inside: how far from the middle, and how large its planet is. */
export const ORBITS = [{ r: 4.3, ball: 0.9 }, { r: 7.1, ball: 1.15 }, { r: 10, ball: 1.4 }] as const;
/** The names of the hints, one for each planet, so that the sign shows the right one: stand behind it, and roll it on. */
export const PUSH = ["pushPink", "pushBlue", "pushGreen"], LANE = ["rollPink", "rollBlue", "rollGreen"];
export type Planet = NonNullable<Boss["parts"]>[number];
type X = Record<string, number>;

/** `speed` of a planet that is rolled. `near` to its cup it slides in by itself. */
const ROLL = { speed: 4.9, near: 1.1, slows: 1.9, touch: 0.22 };

export const makePlanet = (i: number): Planet => ({ id: `planet-${i}`, pos: [0, 0, 0], heading: 0, act: "loose", t: 0, dur: 0 });
export function place(p: Planet, i: number, x: X, a: number): void {
  x[`a${i}`] = wrap(a);
  p.pos[0] = PARK.x + Math.sin(a) * ORBITS[i].r;
  p.pos[2] = PARK.z - Math.cos(a) * ORBITS[i].r;
}
export function orbitPlace(i: number, a: number, to: V3): V3 {
  to[0] = PARK.x + Math.sin(a) * ORBITS[i].r;
  to[1] = 0;
  to[2] = PARK.z - Math.cos(a) * ORBITS[i].r;
  return to;
}
/** The short way to its cup: 1 clockwise, -1 the other way. */
export const wayHome = (x: X, i: number, cup: number) => (wrap(cup - x[`a${i}`]) >= 0 ? 1 : -1);
/** Where to stand to roll it home. */
export const behind = (x: X, i: number, cup: number, to: V3): V3 => orbitPlace(i, x[`a${i}`] - (wayHome(x, i, cup) * (ORBITS[i].ball + HERO.r + 0.05)) / ORBITS[i].r, to);

export function rollOut(p: Planet, i: number, x: X, to: number, dur: number): void {
  p.act = "out";
  p.t = 0;
  p.dur = dur;
  x[`f${i}`] = x[`a${i}`];
  // The long way when that is the way it was sent.
  x[`g${i}`] = to;
  x[`v${i}`] = 0;
}

const free = (u: Unit) => (u.act === "idle" || u.act === "move" || u.act === "kick" || u.act === "throwBomb") && u.carries === undefined;
/** Does he roll this planet now? 1 or -1 is the way, 0 no. He is kept behind it, so that he goes round the bend without steering. */
function push(w: World, u: Body, p: Planet, i: number, x: X, cup: number): number {
  if (w.stick === null || !free(u)) return 0;
  const o = ORBITS[i], a = x[`a${i}`], tx = Math.cos(a), tz = Math.sin(a);
  const dx = u.pos[0] - p.pos[0], dz = u.pos[2] - p.pos[2], d = hyp(dx, dz) || 1, full = o.ball + HERO.r;
  if (d > full + ROLL.touch) return 0;
  const sx = Math.sin(w.stick), sz = -Math.cos(w.stick), along = sx * tx + sz * tz, way = along >= 0 ? 1 : -1;
  // He stands behind it as he looks along the orbit.
  const back = (-(dx * tx + dz * tz) * way) / d;
  if (Math.abs(along) > 0.3 && back > 0.3) {
    lead(u, orbitPlace(i, a - (way * (full + 0.04)) / o.r, spot), 9);
    u.heading = turnTo(u.heading, headingOf(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]), 14 * STEP);
    return way;
  }
  // He walks against its side: he slides round it, to the side from which it rolls home.
  if (-(sx * dx + sz * dz) / d > 0.45) lead(u, behind(x, i, cup, spot), 4.5);
  return 0;
}
const spot: V3 = [0, 0, 0];
function lead(u: Body, to: V3, speed: number): void {
  const x = to[0] - u.pos[0], z = to[2] - u.pos[2], d = hyp(x, z);
  if (d < 1e-4) return;
  const k = Math.min(1, (speed * STEP) / d);
  u.pos[0] += x * k;
  u.pos[2] += z * k;
}

/** One step of one planet. `helper`: somebody who shows it. Says what has happened. */
export function stepPlanet(w: World, p: Planet, i: number, x: X, cup: number, helper: Body | null = null): "" | "roll" | "home" {
  const o = ORBITS[i], was = x[`a${i}`];
  p.t += STEP;
  if (p.act === "home") {
    place(p, i, x, was + clamp(wrap(cup - was), -0.05, 0.05));
    return "";
  }
  if (p.act === "out") {
    const k = clamp(p.t / p.dur, 0, 1), e = 1 - (1 - k) ** 2;
    place(p, i, x, x[`f${i}`] + (x[`g${i}`] - x[`f${i}`]) * e);
    p.heading += wrap(x[`a${i}`] - was) * (o.r / o.ball);
    if (k >= 1) {
      p.act = "loose";
      p.t = 0;
    }
    return "";
  }
  let way = push(w, active(w), p, i, x, cup), fast: number = ROLL.speed;
  if (!way && helper) {
    const at = behind(x, i, cup, spot);
    if (hyp(at[0] - helper.pos[0], at[2] - helper.pos[2]) < 1) {
      way = wayHome(x, i, cup);
      fast = 3.6;
      helper.heading = headingOf(p.pos[0] - helper.pos[0], p.pos[2] - helper.pos[2]);
    }
  }
  const v = `v${i}`, before = x[v];
  if (way) x[v] += clamp(way * fast - x[v], -30 * STEP, 30 * STEP);
  else x[v] -= clamp(x[v], -ROLL.slows * STEP * 3, ROLL.slows * STEP * 3);
  // Near its cup it slides in by itself, as soon as it moves.
  const left = wrap(cup - was) * o.r;
  if (Math.abs(left) < ROLL.near && Math.abs(x[v]) > 0.3 && Math.sign(left) !== -Math.sign(x[v])) x[v] = Math.sign(left) * Math.max(2.4, Math.abs(x[v]));
  const step = (x[v] * STEP) / o.r;
  place(p, i, x, was + step);
  p.heading += (x[v] * STEP) / o.ball;
  if (Math.abs(left) < 0.12 || (Math.abs(left) < 1 && Math.sign(wrap(cup - x[`a${i}`])) !== Math.sign(left))) {
    x[v] = 0;
    p.act = "home";
    p.t = 0;
    return "home";
  }
  return way && Math.abs(before) < 0.2 ? "roll" : "";
}
/** Is he behind it and touches it now? */
export const touches = (p: Planet, i: number, u: { pos: V3 }) => p.act === "loose" && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < ORBITS[i].ball + HERO.r + ROLL.touch + 0.1;
/** Does he touch it from behind, so that he only has to walk on? Beside it or before it the sign still leads him behind it. */
export function pushes(p: Planet, i: number, x: X, cup: number, u: { pos: V3 }): boolean {
  if (!touches(p, i, u)) return false;
  const way = wayHome(x, i, cup), a = x[`a${i}`], dx = u.pos[0] - p.pos[0], dz = u.pos[2] - p.pos[2];
  return (-(dx * Math.cos(a) + dz * Math.sin(a)) * way) / (hyp(dx, dz) || 1) > 0.3;
}
/** The next piece of its way, for the sign: always a little before it, and at the end the cup. */
export function ahead(x: X, i: number, cup: number, to: V3): V3 {
  const left = wrap(cup - x[`a${i}`]), far = (ORBITS[i].ball + 2.2) / ORBITS[i].r;
  return orbitPlace(i, x[`a${i}`] + clamp(left, -far, far), to);
}
/** A ball that meets it: a clink, and it trembles a little along its orbit. */
export function clink(p: Planet, i: number, x: X, dx: number, dz: number): void {
  const a = x[`a${i}`];
  x[`v${i}`] = clamp(dx * Math.cos(a) + dz * Math.sin(a), -1, 1) * 1.6;
  p.t = 0;
}
