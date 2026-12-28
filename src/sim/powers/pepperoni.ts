/** A flying pizza slice glances off the crooks in its path. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 21, FAR = 9.3, RADIUS = 0.9, MAX_HITS = 2;

export const pepperoni: Power = {
  again: 2.35, over: true, reach: { range: 8.6, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.28);
    const s = shoot(w, use, "fly", [u.pos[0], 0.76, u.pos[2]], u.heading, RADIUS, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 2.9, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), [x, , z] = s.pos;
    const travel = Math.max(0, Math.min(s.far - s.gone, SPEED * STEP));
    const moved = cast(w.ground, x, z, dx, dz, travel, 0.37, "ball");
    s.pos[0] += dx * moved;
    s.pos[2] += dz * moved;
    s.gone += moved;
    s.pos[1] = 0.76 + 0.67 * Math.sin(Math.PI * Math.min(1, s.gone / FAR));
    for (const c of units(w)) {
      if (s.use.hits >= MAX_HITS) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const along = clamp((c.pos[0] - x) * dx + (c.pos[2] - z) * dz, 0, moved);
      const ox = x + dx * along, oz = z + dz * along;
      const gapX = c.pos[0] - ox, gapZ = c.pos[2] - oz, gap = hyp(gapX, gapZ);
      if (gap > s.r + CROOK_R) continue;
      if (gap > 0.08 && cast(w.ground, ox, oz, gapX / gap, gapZ / gap, gap, 0.25, "ball") < gap - 0.07) continue;
      if (reach(w, s, c, dx, dz, true)) landed(w, s);
    }
    if (moved < travel - 0.01 || s.t >= s.dur || s.use.hits >= MAX_HITS) turnInto(s, "fade", 0.22);
  },
};
