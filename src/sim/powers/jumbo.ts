import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 13, FAR = 11, R = 0.8;
const TIP = 0.36, FADE = 0.18;

/** A suitcase rolls through a line of crooks. A wall or a shield makes it tip over. */
export const jumbo: Power = {
  again: 2.7, reach: { range: FAR - 0.65, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.29);
    const s = shoot(w, use, "roll", [u.pos[0], 0, u.pos[2]], u.heading, R, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "tip") {
      if (s.t >= s.dur) turnInto(s, "fade", FADE);
      return;
    }
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 0.9, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), [x, , z] = s.pos;
    const max = Math.min(SPEED * STEP, FAR - s.gone);
    const distance = cast(w.ground, x, z, dx, dz, max, R * 0.55, "ball");
    s.pos[0] += dx * distance;
    s.pos[2] += dz * distance;
    s.gone += distance;
    const along = (p: typeof s.pos) => (p[0] - x) * dx + (p[2] - z) * dz;
    const hits = units(w).filter(c => isAwake(c) && !s.met.has(c.id) &&
      distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) <= R + CROOK_R)
      .sort((a, b) => along(a.pos) - along(b.pos));
    for (const c of hits) {
      if (reach(w, s, c, dx, dz)) landed(w, s);
      else { turnInto(s, "tip", TIP); return; }
    }
    if (distance < max - 1e-6 || s.gone >= FAR - 1e-6) turnInto(s, "tip", TIP);
  },
};
