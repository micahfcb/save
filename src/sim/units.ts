import { HOVER, STEP } from "../contract.ts";
import { pushOut } from "./ground.ts";
import { headingOf, turnTo, hyp } from "./math.ts";
import { CROOK_R, HERO } from "./tuning.ts";
import { isAwake, units, type Body, type World } from "./world.ts";

/** Moves everybody: from the wish of a brain (mind.wx, wz, speed) to a position that touches nothing. */

/** Acts in which a body stands where it is, or somebody else moves it. */
const HELD = new Set(["carried", "flying", "bounce", "jailed", "dizzy", "stuck", "flat", "plop", "squashed", "lunge", "sorry", "windup"]);
const FREE_HEADING = new Set(["idle", "move", "flee", "hunt", "carry", "swapIn", "cheer", "turned"]);

const spot: [number, number, number] = [0, 0, 0];

export function walk(w: World, u: Body, wx: number, wz: number, speed: number, accel: number): void {
  const m = u.mind;
  const gx = wx * speed;
  const gz = wz * speed;
  const dx = gx - m.vx;
  const dz = gz - m.vz;
  const d = hyp(dx, dz);
  const step = accel * STEP;
  if (d <= step) {
    m.vx = gx;
    m.vz = gz;
  } else {
    m.vx += (dx / d) * step;
    m.vz += (dz / d) * step;
  }
  if (m.vx === 0 && m.vz === 0) return;
  spot[0] = u.pos[0] + m.vx * STEP;
  spot[2] = u.pos[2] + m.vz * STEP;
  if (pushOut(w.ground, spot, u.side === "hero" ? HERO.r : CROOK_R)) {
    // What the wall took away is gone, so the body slides along it.
    m.vx = (spot[0] - u.pos[0]) / STEP;
    m.vz = (spot[2] - u.pos[2]) / STEP;
  }
  u.pos[0] = spot[0];
  u.pos[2] = spot[2];
}

/** Everybody except the played hero, who has his own step in hero.ts. */
export function stepCrowd(w: World): void {
  for (const u of units(w)) {
    if (u.id === w.state.active) continue;
    const m = u.mind;
    if (HELD.has(u.act)) {
      m.vx = 0;
      m.vz = 0;
      continue;
    }
    walk(w, u, m.wx, m.wz, m.speed, u.side === "hero" ? 40 : 30);
    if (FREE_HEADING.has(u.act) && u.kind !== "shield" && (m.wx !== 0 || m.wz !== 0)) {
      u.heading = turnTo(u.heading, headingOf(m.wx, m.wz), 10 * STEP);
    }
  }
}

const WIDE = 2.4;
/** Awake crooks keep apart, so that each can be seen, and nobody crowds the played hero. */
function room(w: World, a: Body, b: Body): number {
  if (a.side !== b.side) return 0.9;
  if (a.side === "crook") return isAwake(a) && isAwake(b) ? WIDE : 1.1;
  return (a.id === w.state.active || b.id === w.state.active) && a.act !== "turned" && b.act !== "turned" ? 1.9 : 1.1;
}

const moved = (u: Body) => u.act === "carried" || u.act === "flying" || u.act === "bounce" || u.act === "jailed" || u.act === "catchAndSlam";
/** The places of all bodies in one row, in step with `pos`. Every pair is looked at in every step, and almost all are far apart: this loop was 40% of the cost of the rules. */
let xs = new Float64Array(64), zs = new Float64Array(64);

/** Keeps bodies apart. The played hero is never pushed: others make room. */
export function spread(w: World): void {
  // Those who come out of the jail walk through the door, and nobody pushes them back in.
  if (w.state.phase === "release") return;
  const list = units(w);
  const n = list.length;
  if (n > xs.length) {
    xs = new Float64Array(n * 2);
    zs = new Float64Array(n * 2);
  }
  // Whoever somebody else moves is nowhere for the others.
  for (let i = 0; i < n; i++) {
    const u = list[i];
    xs[i] = moved(u) ? NaN : u.pos[0];
    zs[i] = u.pos[2];
  }
  for (let i = 0; i < n; i++) {
    let x = xs[i];
    let z = zs[i];
    if (x !== x) continue;
    for (let j = i + 1; j < n; j++) {
      const dx = xs[j] - x;
      if (!(dx <= WIDE && dx >= -WIDE)) continue;
      const dz = zs[j] - z;
      if (dz > WIDE || dz < -WIDE) continue;
      const a = list[i];
      const b = list[j];
      const min = room(w, a, b);
      const d = hyp(dx, dz);
      if (d >= min) continue;
      const fixA = a.id === w.state.active || HELD.has(a.act);
      const fixB = b.id === w.state.active || HELD.has(b.act);
      if (fixA && fixB) continue;
      const nx = d > 1e-4 ? dx / d : 1;
      const nz = d > 1e-4 ? dz / d : 0;
      // Far ones drift apart, close ones are pushed.
      const push = d < 1.1 ? (min > 1.1 ? 1.1 + 0.04 - d : min - d) * 0.25 : (min - d) * 0.03;
      nudge(w, a, -nx * push * (fixA ? 0 : fixB ? 2 : 1), -nz * push * (fixA ? 0 : fixB ? 2 : 1));
      nudge(w, b, nx * push * (fixB ? 0 : fixA ? 2 : 1), nz * push * (fixB ? 0 : fixA ? 2 : 1));
      x = xs[i] = a.pos[0];
      z = zs[i] = a.pos[2];
      xs[j] = b.pos[0];
      zs[j] = b.pos[2];
    }
  }
}
function nudge(w: World, u: Body, x: number, z: number): void {
  if (x === 0 && z === 0) return;
  u.pos[0] += x;
  u.pos[2] += z;
  pushOut(w.ground, u.pos, u.side === "hero" ? HERO.r : CROOK_R);
}

/** Height on the ground or in the air, for everybody whom nobody holds. */
export function settle(u: Body, floor = 0): void {
  if (u.act === "carried" || u.act === "flying" || u.act === "bounce") return;
  const goal = floor + (u.side === "hero" && u.act !== "squashed" && u.act !== "turned" ? HOVER : 0);
  if (u.pos[1] === goal) return;
  const d = goal - u.pos[1];
  const step = (d > 0 ? 4 : 9) * STEP;
  u.pos[1] = Math.abs(d) <= step ? goal : u.pos[1] + Math.sign(d) * step;
}
