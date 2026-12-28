import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** A glazed donut rolls through a row of up to four crooks. A wall or a raised lid makes it crumble. */
const SPEED = 12, FAR = 11, RADIUS = 0.7, MAX_HITS = 4;

export const dough: Power = {
  again: 2.6, reach: { range: 10, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.3);
    const s = shoot(w, use, "roll", [u.pos[0], 0, u.pos[2]], u.heading, RADIUS, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "burst") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 1.5, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    const x = s.pos[0], z = s.pos[2];
    const left = s.far - s.gone;
    const step = Math.min(left, SPEED * STEP);
    const travel = cast(w.ground, x, z, dx, dz, step, 0.4, "ball");
    const nextX = x + dx * travel, nextZ = z + dz * travel;
    const crooks = units(w).flatMap((c) => {
      if (!isAwake(c) || s.met.has(c.id)) return [];
      const [cx, , cz] = c.pos;
      const gap = s.r + CROOK_R;
      if (distToLine(cx, cz, x, z, nextX, nextZ) > gap) return [];
      const along = (cx - x) * dx + (cz - z) * dz;
      const aside = (cx - x) * dz - (cz - z) * dx;
      const at = Math.max(0, along - Math.sqrt(Math.max(0, gap * gap - aside * aside)));
      return [{ c, at }];
    }).sort((a, b) => a.at - b.at);

    const before = s.use.hits;
    let went = travel, stopped = travel < step - 1e-9 || left - travel < 1e-9;
    for (const { c, at } of crooks) {
      s.pos[0] = x + dx * at;
      s.pos[2] = z + dz * at;
      if (!reach(w, s, c, dx, dz) || s.use.hits >= MAX_HITS) {
        went = at;
        stopped = true;
        break;
      }
    }
    s.pos[0] = x + dx * went;
    s.pos[2] = z + dz * went;
    s.gone += went;
    s.vel[0] = dx * SPEED;
    s.vel[2] = dz * SPEED;
    if (s.use.hits > before) landed(w, s);
    if (stopped) turnInto(s, "burst", 0.3);
  },
};
