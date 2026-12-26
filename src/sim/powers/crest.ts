import { STEP } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { isAwake, units, type Body, type World } from "../world.ts";
import { busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * A gust of feathers. `gust`: he is not to be seen, and a whirl of feathers runs at 15 m/s to the nearest one and on to the next, up to three. Whoever is in it is tickled and goes dizzy, also behind his lid.
 * `poof` 0.4: there he is again. `pos` is he himself, and nothing can hit him meanwhile. One "hit" for each of them.
 */
export const GUST = { speed: 15, r: 1.3, many: 3, first: 8, more: 6 };
const POOF = 0.4;
const LONGEST = 1.6;

function next(w: World, s: Shot, far: number): Body | undefined {
  let best = far;
  let found: Body | undefined;
  for (const c of units(w)) {
    if (!isAwake(c) || s.met.has(c.id)) continue;
    const d = hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]);
    if (d >= best) continue;
    best = d;
    found = c;
  }
  return found;
}

export const crest: Power = {
  again: 5, tied: true, over: true, reach: { range: GUST.first, speed: GUST.speed, ground: false, lids: false },
  start(w, u, use, goal) {
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, LONGEST + POOF);
    u.mind.safe = Math.max(u.mind.safe, LONGEST + POOF);
    shoot(w, use, "gust", u.pos, u.heading, GUST.r, LONGEST, 0, goal?.id ?? 0);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "poof") {
      s.pos[0] = u.pos[0];
      s.pos[2] = u.pos[2];
      if (s.t >= s.dur) s.act = "";
      return;
    }
    let goal = w.byId.get(s.goal);
    if (!goal || !isAwake(goal) || s.met.has(goal.id)) goal = s.use.hits < GUST.many ? next(w, s, s.use.hits ? GUST.more : GUST.first) : undefined;
    s.goal = goal?.id ?? 0;
    if (goal) {
      const h = headingOf(goal.pos[0] - s.pos[0], goal.pos[2] - s.pos[2]);
      s.heading = turnTo(s.heading, h, 16 * STEP);
      s.vel[0] = dirX(s.heading) * GUST.speed;
      s.vel[2] = dirZ(s.heading) * GUST.speed;
      s.pos[0] += s.vel[0] * STEP;
      s.pos[2] += s.vel[2] * STEP;
      s.gone += GUST.speed * STEP;
      for (const c of units(w)) {
        if (s.use.hits >= GUST.many || !isAwake(c) || s.met.has(c.id) || hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) > s.r) continue;
        reach(w, s, c, 0, 0, true);
        landed(w, s);
      }
    }
    if (!goal || s.t >= s.dur) {
      pushOut(w.ground, s.pos, HERO.r);
      turnInto(s, "poof", POOF);
      busy(u, POOF);
      u.mind.vx = u.mind.vz = 0;
      u.mind.safe = POOF;
    }
    u.heading = s.heading;
    u.pos[0] = s.pos[0];
    u.pos[2] = s.pos[2];
  },
};
