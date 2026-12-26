import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * A slide of soap. `slide` 0.6: foam runs over the floor from his feet, straight ahead, and everybody whom it meets slips on it and falls. It passes under a lid.
 * `foam` 1: the slide lies there, and whoever steps on it slips too. `pos`: where it begins, `heading`: where it runs, `r`: how long it is now. One "hit" each time somebody falls.
 */
export const SLIDE = { far: 8.5, speed: 14, wide: 1.05 };
const FOAM = 1;

export const plop: Power = {
  again: 2.7, over: true, reach: { range: SLIDE.far, speed: SLIDE.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SLIDE.speed);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.35);
    shoot(w, use, "slide", [u.pos[0], 0, u.pos[2]], u.heading, 0.4, SLIDE.far / SLIDE.speed, SLIDE.far);
  },
  step(w, s) {
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    if (s.act === "slide") {
      const go = cast(w.ground, s.pos[0] + dx * s.r, s.pos[2] + dz * s.r, dx, dz, SLIDE.speed * STEP, 0.4, "ball");
      s.r += go;
      if (go < SLIDE.speed * STEP - 1e-9 || s.r >= s.far) turnInto(s, "foam", FOAM);
    } else if (s.t >= s.dur) {
      s.act = "";
      return;
    }
    const before = s.use.hits;
    for (const c of units(w)) if (isAwake(c) && !s.met.has(c.id) && distToLine(c.pos[0], c.pos[2], s.pos[0], s.pos[2], s.pos[0] + dx * s.r, s.pos[2] + dz * s.r) < SLIDE.wide + CROOK_R * 0.5) reach(w, s, c, dx, dz, true);
    if (s.use.hits > before) landed(w, s);
  },
};
