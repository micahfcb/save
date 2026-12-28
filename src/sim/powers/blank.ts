import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * A road of wet paint. `roll`: a big brush runs straight ahead and leaves a wide road of four colours, and whoever is on it slips. It passes under a lid.
 * `wet` 0.9: the road lies there, and whoever walks onto it slips too. `pos`: where it begins, `heading`: where it runs, `r`: how long it is now. One "hit" each time somebody falls.
 */
export const ROAD = { far: 7, speed: 11, wide: 1.4 };
const WET = 0.9;

export const blank: Power = {
  again: 2.9, over: true, reach: { range: ROAD.far, speed: ROAD.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, ROAD.speed);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.45);
    shoot(w, use, "roll", [u.pos[0], 0, u.pos[2]], u.heading, 0.5, ROAD.far / ROAD.speed, ROAD.far);
  },
  step(w, s) {
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    if (s.act === "roll") {
      const go = cast(w.ground, s.pos[0] + dx * s.r, s.pos[2] + dz * s.r, dx, dz, ROAD.speed * STEP, 0.4, "ball");
      s.r += go;
      if (go < ROAD.speed * STEP - 1e-9 || s.r >= s.far) turnInto(s, "wet", WET);
    } else if (s.t >= s.dur) {
      s.act = "";
      return;
    }
    const before = s.use.hits;
    for (const c of units(w)) if (isAwake(c) && !s.met.has(c.id) && distToLine(c.pos[0], c.pos[2], s.pos[0], s.pos[2], s.pos[0] + dx * s.r, s.pos[2] + dz * s.r) < ROAD.wide + CROOK_R * 0.5) reach(w, s, c, dx, dz, true);
    if (s.use.hits > before) landed(w, s);
  },
};
