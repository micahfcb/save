/** A snowball picks up snow as it rolls, so the same path can reach more crooks farther away. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 15.2, FAR = 10.8, SMALL = 0.55, BIG = 1.5, MOST = 3;

export const yeti: Power = {
  again: 2.5, over: true, reach: { range: 9.5, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.28);
    const s = shoot(w, use, "roll", [u.pos[0], SMALL, u.pos[2]], u.heading, SMALL, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "burst") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 1.75, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), [x, , z] = s.pos;
    const travel = Math.max(0, Math.min(FAR - s.gone, SPEED * STEP));
    const nextRadius = SMALL + (BIG - SMALL) * Math.min(1, (s.gone + travel) / FAR);
    const moved = cast(w.ground, x, z, dx, dz, travel, nextRadius * 0.64, "ball");
    s.gone += moved;
    s.r = SMALL + (BIG - SMALL) * Math.min(1, s.gone / FAR);
    s.pos = [x + dx * moved, s.r, z + dz * moved];
    for (const c of units(w)) {
      if (s.use.hits >= MOST) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const along = clamp((c.pos[0] - x) * dx + (c.pos[2] - z) * dz, 0, moved);
      const ox = x + dx * along, oz = z + dz * along;
      const gapX = c.pos[0] - ox, gapZ = c.pos[2] - oz, distance = hyp(gapX, gapZ);
      if (distance > s.r + CROOK_R) continue;
      if (distance > 0.08 && cast(w.ground, ox, oz, gapX / distance, gapZ / distance, distance, 0.25, "ball") < distance - 0.08) continue;
      if (reach(w, s, c, dx, dz, true)) landed(w, s);
    }
    if (moved < travel - 0.01 || s.gone >= FAR - 0.001 || s.use.hits >= MOST || s.t >= s.dur) turnInto(s, "burst", 0.26);
  },
};
