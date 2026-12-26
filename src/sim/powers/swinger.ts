import { STEP } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { TAU, clamp, dirX, dirZ, distToLine, wrap } from "../math.ts";
import { CROOK_R, HERO } from "../tuning.ts";
import { flatDist, isAwake, units } from "../world.ts";
import { busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * The big swing. A rope falls from the sky, he takes it and swings once round in a circle, feet first: out to the marked one and back to where he began. Everybody in his way tumbles, with or without a lid.
 * `swing` 0.9: `pos` is he himself, `heading` the way he flies, `far` the radius of the circle, vel is not used. `land` 0.25: the rope flies up again. Nothing can hit him meanwhile.
 */
const TIME = 0.9;
const LAND = 0.25;
const R = 1.1;
const ROPE = 0.3;
const FAR = 6.6;
const ROUND = { from: 1.9, to: 3.1 };

export const swinger: Power = {
  again: 2.5, tied: true, over: true, reach: { range: FAR, speed: 14, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, TIME + LAND);
    const r = clamp((goal ? flatDist(goal.pos, u.pos) : FAR) / 2, ROUND.from, ROUND.to);
    // `goal` keeps the heading to the middle of the circle.
    const s = shoot(w, use, "swing", u.pos, u.heading - Math.PI / 2, R, TIME, r, u.heading);
    s.vel[0] = u.pos[0] + dirX(u.heading) * r;
    s.vel[2] = u.pos[2] + dirZ(u.heading) * r;
    u.mind.safe = Math.max(u.mind.safe, 0.3);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "land") {
      s.pos[0] = u.pos[0];
      s.pos[2] = u.pos[2];
      if (s.t >= s.dur) s.act = "";
      return;
    }
    u.mind.safe = Math.max(u.mind.safe, 0.1);
    const x = s.pos[0];
    const z = s.pos[2];
    const k = clamp(s.t / s.dur, 0, 1);
    // Seen from the middle he begins on the near side, and goes round against the clock.
    const h = s.goal + Math.PI - TAU * k;
    s.pos[0] = s.vel[0] + dirX(h) * s.far;
    s.pos[2] = s.vel[2] + dirZ(h) * s.far;
    s.heading = wrap(h - Math.PI / 2);
    pushOut(w.ground, s.pos, HERO.r);
    for (const c of units(w)) {
      // His feet on the circle, and the rope for whoever stands inside it.
      const d = Math.min(distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) - s.r, distToLine(c.pos[0], c.pos[2], s.vel[0], s.vel[2], s.pos[0], s.pos[2]) - ROPE);
      if (!isAwake(c) || s.met.has(c.id) || d > CROOK_R) continue;
      if (reach(w, s, c, dirX(s.heading), dirZ(s.heading), true)) landed(w, s);
    }
    u.pos[0] = s.pos[0];
    u.pos[2] = s.pos[2];
    u.heading = s.heading;
    if (k < 1) return;
    u.mind.vx = u.mind.vz = 0;
    turnInto(s, "land", LAND);
  },
};
