import { STEP } from "../../contract.ts";
import { inView } from "../attack.ts";
import { stares } from "../ball.ts";
import { cast, isFree } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { goTo } from "../steer.ts";
import { active, flatDist, isAwake, isLoose, setAct, units, type Body, type World } from "../world.ts";

/**
 * Nobody has to search. When the player has seen no crook for a few seconds, the nearest one comes from wherever he is
 * into the picture and makes faces. Then he runs, dashes or turns again as his kind does.
 */
const VISIT = { after: 4, seen: 14, speed: 7, faces: 1.4, most: 12, shy: 2.6 };
/** Where he shows himself, as the camera looks: metres ahead of the hero, and to the side. The last ones are for a hero before a wall. */
const PLACES = [[6.5, 0], [6, 2.5], [6, -2.5], [4.5, 4], [4.5, -4], [2.5, 4.5], [2.5, -4.5], [0.5, 4.3], [0.5, -4.3], [-1.5, 3.4], [-1.5, -3.4]];

/** The player sees him: in the picture, not far, and nothing tall between him and the hero. */
export function inSight(w: World, x: number, z: number): boolean {
  const a = active(w);
  const dx = x - a.pos[0];
  const dz = z - a.pos[2];
  const d = hyp(dx, dz);
  spot.pos[0] = x;
  spot.pos[2] = z;
  return d < VISIT.seen && inView(w, spot) && (d < 0.5 || cast(w.ground, a.pos[0], a.pos[2], dx / d, dz / d, d, 0.2, "ball") >= d - 0.1);
}
const spot: { pos: [number, number, number] } = { pos: [0, 0, 0] };

export function stepVisit(w: World): void {
  const v = w.visit;
  const a = active(w);
  let seen = a.carries !== undefined || w.flights.length > 0;
  let best: Body | undefined;
  let far = Infinity;
  for (const u of units(w)) {
    if (!isAwake(u) && !isLoose(u)) continue;
    if (!seen && inSight(w, u.pos[0], u.pos[2])) seen = true;
    const d = flatDist(u.pos, a.pos);
    if (!isAwake(u) || u.act === "windup" || u.act === "lunge" || u.act === "rest" || d >= far) continue;
    far = d;
    best = u;
  }
  v.empty = seen ? 0 : v.empty + STEP;
  if (v.id) {
    v.left -= STEP;
    const u = w.byId.get(v.id);
    if (!u || !isAwake(u) || u.act === "windup" || u.act === "lunge" || v.left <= 0) v.id = 0;
  } else if (v.empty > VISIT.after && best) {
    v.id = best.id;
    v.left = VISIT.most;
    setAct(best, "idle");
    best.mind.think = 0;
  }
}

/** True while this one is on his visit, and his own brain has to wait. */
export function visits(w: World, u: Body, slow: number): boolean {
  if (w.visit.id !== u.id || u.act === "rest") return false;
  const a = active(w);
  const m = u.mind;
  const d = flatDist(u.pos, a.pos);
  if (u.act === "cheer") {
    m.wx = 0;
    m.wz = 0;
    u.heading = turnTo(u.heading, headingOf(a.pos[0] - u.pos[0], a.pos[2] - u.pos[2]), 7 * STEP);
    if (u.t < u.dur && (d > VISIT.shy || stares(w, u))) return true;
    // Back to his own brain, as if he had just come.
    w.visit.id = 0;
    setAct(u, "idle");
    m.a = 0;
    m.b = 0;
    m.think = 0;
    return false;
  }
  m.think -= STEP;
  if (m.think > 0) return true;
  m.think = 0.1;
  const c = w.camera;
  for (const [ahead, side] of PLACES) {
    const x = a.pos[0] + dirX(c) * ahead + Math.cos(c) * side;
    const z = a.pos[2] + dirZ(c) * ahead + Math.sin(c) * side;
    if (!isFree(w.ground, x, z, 0.6) || !inSight(w, x, z)) continue;
    m.gx = x;
    m.gz = z;
    break;
  }
  if (hyp(m.gx - u.pos[0], m.gz - u.pos[2]) < 0.3 || (d < 7.5 && inSight(w, u.pos[0], u.pos[2]))) {
    setAct(u, "cheer", VISIT.faces);
    m.wx = 0;
    m.wz = 0;
    return true;
  }
  goTo(w, u, m.gx, m.gz, VISIT.speed * slow, 0.25);
  if (m.wx || m.wz) u.heading = turnTo(u.heading, headingOf(m.wx, m.wz), 0.9);
  return true;
}
