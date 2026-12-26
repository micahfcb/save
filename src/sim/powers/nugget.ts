import { STEP } from "../../contract.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { CROOK_R, HERO } from "../tuning.ts";
import { flatDist, isAwake, units, type Body, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * The crumb ball. He rolls himself in crumbs and is a bowling ball that grows with each one he knocks over: `roll` (12.5 m/s, `r` 0.95 to 1.5), in a soft bend from one to the next, up to `MOST`.
 * Then `crack` 0.35: the crumbs fly off, and he stands there. `pos` is he himself, and nothing can hit him meanwhile. Off a lid he bounces with a clang to the next one, and along a wall he rolls on.
 */
const SPEED = 12.5;
const MOST = 4;
const FAR = 9;
const NEXT = 6;
const TURN = 7;
const LONGEST = 1.5;
const CRACK = 0.35;

/** The nearest one that he has not met, and the way to him is free. */
function nextOf(w: World, s: Shot, far: number): Body | undefined {
  let best = far;
  let found: Body | undefined;
  for (const c of units(w)) {
    const d = flatDist(c.pos, s.pos) || 1;
    if (!isAwake(c) || s.met.has(c.id) || d >= best || cast(w.ground, s.pos[0], s.pos[2], (c.pos[0] - s.pos[0]) / d, (c.pos[2] - s.pos[2]) / d, d, HERO.r, "walk") < d - 0.3) continue;
    best = d;
    found = c;
  }
  return found;
}

export const nugget: Power = {
  again: 2.7, tied: true, reach: { range: FAR, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    busy(u, LONGEST + CRACK);
    const s = shoot(w, use, "roll", u.pos, u.heading, 0.95, LONGEST, 0, goal?.id ?? 0);
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      s.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    u.mind.safe = Math.max(u.mind.safe, 0.3);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "crack") {
      s.pos[0] = u.pos[0];
      s.pos[2] = u.pos[2];
      if (s.t >= s.dur) s.act = "";
      return;
    }
    u.mind.safe = Math.max(u.mind.safe, 0.1);
    const c = w.byId.get(s.goal);
    if (c && isAwake(c) && !s.met.has(c.id)) {
      const [x, z] = ahead(u, c, SPEED);
      s.heading = turnTo(s.heading, headingOf(x - s.pos[0], z - s.pos[2]), TURN * STEP);
    } else s.goal = nextOf(w, s, NEXT)?.id ?? 0;
    const x = s.pos[0];
    const z = s.pos[2];
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    const want = SPEED * STEP;
    s.vel[0] = dx * SPEED;
    s.vel[2] = dz * SPEED;
    s.pos[0] += dx * want;
    s.pos[2] += dz * want;
    // Along a wall he rolls on, and only right against it he stops.
    pushOut(w.ground, s.pos, HERO.r);
    let stop = s.t > 0.2 && hyp(s.pos[0] - x, s.pos[2] - z) < want * 0.25;
    for (const o of units(w)) {
      if (!isAwake(o) || s.met.has(o.id) || distToLine(o.pos[0], o.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (!reach(w, s, o, dx, dz)) {
        // Off the lid he bounces to the next one, and without one he stops.
        s.met.add(o.id);
        const c = nextOf(w, s, NEXT);
        if (c) s.heading = headingOf(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]);
        s.goal = c?.id ?? 0;
        stop = !c;
        continue;
      }
      landed(w, s);
      s.r = Math.min(1.5, s.r + 0.16);
      s.goal = nextOf(w, s, NEXT)?.id ?? 0;
    }
    if (stop) pushOut(w.ground, s.pos, HERO.r);
    u.pos[0] = s.pos[0];
    u.pos[2] = s.pos[2];
    u.heading = s.heading;
    // Nobody is left near him: he rolls on for a last bit.
    const over = s.use.hits >= MOST || (s.goal === 0 && s.t > (s.use.hits ? 0.35 : 0.8));
    if (!stop && !over && s.t < s.dur) return;
    u.mind.vx = u.mind.vz = 0;
    turnInto(s, "crack", CRACK);
    u.dur = u.t + CRACK;
  },
};
