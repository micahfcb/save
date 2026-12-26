import { STEP } from "../../contract.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R, HERO } from "../tuning.ts";
import { flatDist, isAwake, units, type Body, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * The zigzag. `zoom` (one piece of the way, at 20 m/s): he races through the marked one and on to the next near one, up to `LEGS` pieces, and all in his way fall like pins. At each corner there is one "zoom" with a new heading.
 * `skid` 0.3: he brakes sideways. `pos` is he himself, and nothing can hit him meanwhile. A lid stops him with a clang.
 */
const SPEED = 20;
const LEGS = 3;
const NEXT = 5.5;
const PAST = 0.7;
const FAR = 8;
const SKID = 0.3;
const R = 0.9;

/** The next piece, through this one or straight ahead. */
function aimAt(w: World, u: Body, s: Shot, c: Body | undefined): void {
  if (c) {
    const [x, z] = ahead(u, c, SPEED);
    s.heading = headingOf(x - u.pos[0], z - u.pos[2]);
  }
  const want = (c ? flatDist(c.pos, u.pos) : 3) + PAST;
  s.far = cast(w.ground, u.pos[0], u.pos[2], dirX(s.heading), dirZ(s.heading), want, HERO.r, "walk");
  s.gone = 0;
  s.t = 0;
  s.dur = Math.max(STEP, s.far / SPEED);
  s.vel[0] = dirX(s.heading) * SPEED;
  s.vel[2] = dirZ(s.heading) * SPEED;
  u.heading = s.heading;
}
const nextOf = (w: World, u: Body, s: Shot) => {
  let best: Body | undefined;
  for (const c of units(w)) if (isAwake(c) && !s.met.has(c.id) && flatDist(c.pos, u.pos) < (best ? flatDist(best.pos, u.pos) : NEXT)) {
    const d = flatDist(c.pos, u.pos) || 1;
    if (cast(w.ground, u.pos[0], u.pos[2], (c.pos[0] - u.pos[0]) / d, (c.pos[2] - u.pos[2]) / d, d, HERO.r, "walk") >= d - 0.3) best = c;
  }
  return best;
};

export const turbo: Power = {
  again: 2.6, tied: true, reach: { range: FAR, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    busy(u, 1);
    const s = shoot(w, use, "zoom", u.pos, u.heading, R, 1, 0, 1);
    aimAt(w, u, s, goal);
    u.dur = LEGS * (NEXT + PAST) / SPEED + SKID;
    u.mind.safe = Math.max(u.mind.safe, 0.3);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "skid") {
      s.pos[0] = u.pos[0];
      s.pos[2] = u.pos[2];
      if (s.t >= s.dur) s.act = "";
      return;
    }
    u.mind.safe = Math.max(u.mind.safe, 0.1);
    const x = s.pos[0];
    const z = s.pos[2];
    const go = Math.min(s.far - s.gone, SPEED * STEP);
    s.gone += go;
    s.pos[0] += dirX(s.heading) * go;
    s.pos[2] += dirZ(s.heading) * go;
    let stop = false;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (reach(w, s, c, dirX(s.heading), dirZ(s.heading))) landed(w, s);
      else stop = true;
    }
    if (s.gone >= s.far - 1e-6 || stop) pushOut(w.ground, s.pos, HERO.r);
    u.pos[0] = s.pos[0];
    u.pos[2] = s.pos[2];
    if (!stop && s.gone < s.far - 1e-6) return;
    const c = stop || s.goal >= LEGS ? undefined : nextOf(w, u, s);
    if (c) {
      s.goal++;
      aimAt(w, u, s, c);
      return;
    }
    u.mind.vx = u.mind.vz = 0;
    turnInto(s, "skid", SKID);
    u.dur = u.t + SKID;
  },
};
