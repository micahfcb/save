import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** One real bowling ball passes through a row. A shield or obstacle can stop it. */
const SPEED = 12, FAR = 11;

export const tenpin: Power = {
  again: 2.8, reach: { range: 10, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.3);
    const s = shoot(w, use, "roll", [u.pos[0], .59, u.pos[2]], u.heading, 0.7, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 1.5, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2], go = cast(w.ground, x, z, dx, dz, SPEED * STEP, 0.4, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    let stopped = go < SPEED * STEP - 1e-9 || s.gone >= s.far;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (reach(w, s, c, dx, dz)) landed(w, s);
      else stopped = true;
    }
    if (stopped) turnInto(s, "fade", .24);
  },
};
