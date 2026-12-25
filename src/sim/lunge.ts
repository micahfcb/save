import { STEP } from "../contract.ts";
import { hitHero } from "./caught.ts";
import { covers, endWarning, findWarning, warnLine } from "./danger.ts";
import { cast } from "./ground.ts";
import { dirX, dirZ, headingOf } from "./math.ts";
import { GRABBER } from "./tuning.ts";
import { flatDist, units, type Body, type World } from "./world.ts";

/**
 * The jump along a line that is drawn before. Grabbers do it, and heroes who play for the bad guys do it slowly. Who may begin: attack.ts.
 * mind.gx, gz: its end. mind.mark: its warning.
 */

const LEAD = 0.8;

/** Draws the line on the ground. */
export function drawLunge(w: World, u: Body, prey: Body, length: number, warn: number): void {
  const m = u.mind;
  m.wx = 0;
  m.wz = 0;
  m.prey = prey.id;
  m.reach = length;
  point(w, u, prey);
  m.mark = warnLine(w, u.pos, m.gx, m.gz, GRABBER.lineW, warn).id;
}
function point(w: World, u: Body, prey: Body): void {
  const m = u.mind;
  // A cheeky one jumps to where a running hero will be.
  const k = w.cheeky * LEAD;
  const h = headingOf(prey.pos[0] + prey.vel[0] * k - u.pos[0], prey.pos[2] + prey.vel[2] * k - u.pos[2]);
  const far = Math.max(1, cast(w.ground, u.pos[0], u.pos[2], dirX(h), dirZ(h), m.reach, 0.5, "walk"));
  u.heading = h;
  m.gx = u.pos[0] + dirX(h) * far;
  m.gz = u.pos[2] + dirZ(h) * far;
}

/**
 * While he winds up, the line follows his prey, and it stops well before the jump. So whoever keeps moving gets away,
 * and whoever stands, or spins somebody around, is caught.
 */
export function trackLunge(w: World, u: Body): void {
  if (u.dur - u.t < w.tune.commit) return;
  const prey = w.byId.get(u.mind.prey);
  const line = findWarning(w, u.mind.mark);
  if (!prey || !line || line.shape.kind !== "line") return;
  point(w, u, prey);
  line.shape.to[0] = u.mind.gx;
  line.shape.to[2] = u.mind.gz;
}

/** One step of the jump. True when it has caught somebody. The drawn strip is what hits, as far as he has come. */
export function stepLunge(w: World, u: Body, left: number): boolean {
  const m = u.mind;
  const part = Math.min(1, STEP / Math.max(STEP, left));
  u.pos[0] += (m.gx - u.pos[0]) * part;
  u.pos[2] += (m.gz - u.pos[2]) * part;
  const line = findWarning(w, m.mark);
  let caught = false;
  for (const h of units(w)) {
    if (h.side !== "hero" || h.id === u.id || !line || !covers(line, h.pos[0], h.pos[2])) continue;
    if (flatDist(h.pos, u.pos) < GRABBER.hitR && hitHero(w, h, u.side === "hero" ? "mask" : "sack")) caught = true;
  }
  return caught;
}
export const stopLunge = (w: World, u: Body) => endWarning(w, u.mind.mark);
