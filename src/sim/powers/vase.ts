import { STEP } from "../../contract.ts";
import { isFree } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { isAwake, units } from "../world.ts";
import { busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** A single clay bell descends over a crook. Its opening covers just one. */
const FALL = 0.52, HEIGHT = 3.8, RANGE = 9.2;

export const vase: Power = {
  again: 2.4, reach: { range: RANGE, speed: 0, ground: false, lids: false }, over: true,
  start(w, u, use, goal) {
    let x = goal ? goal.pos[0] + goal.vel[0] * FALL * 0.78 : u.pos[0] + dirX(u.heading) * 3;
    let z = goal ? goal.pos[2] + goal.vel[2] * FALL * 0.78 : u.pos[2] + dirZ(u.heading) * 3;
    if (goal && !isFree(w.ground, x, z, 0.53)) [x, , z] = goal.pos;
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    busy(u, 0.3);
    const strength = w.state.setup.power?.vase ?? 1;
    shoot(w, use, "drop", [x, HEIGHT, z], u.heading, 1.22 + 0.14 * strength, FALL, 0, goal?.id);
  },
  step(w, s) {
    if (s.act === "vanish") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "trap") {
      if (s.t >= s.dur) turnInto(s, "vanish", 0.27);
      return;
    }
    const goal = w.byId.get(s.goal);
    if (goal && isAwake(goal) && s.t < FALL - 0.10) {
      const time = FALL - s.t;
      const x = goal.pos[0] + goal.vel[0] * time * 0.8, z = goal.pos[2] + goal.vel[2] * time * 0.8;
      const dx = x - s.pos[0], dz = z - s.pos[2], d = hyp(dx, dz);
      const k = Math.min(1, 5 * STEP / (d || 1));
      if (isFree(w.ground, s.pos[0] + dx * k, s.pos[2] + dz * k, 0.53)) {
        s.pos[0] += dx * k;
        s.pos[2] += dz * k;
      }
    }
    const progress = Math.min(1, s.t / s.dur);
    s.pos[1] = HEIGHT * (1 - progress * progress);
    s.vel[1] = -2 * HEIGHT * progress / s.dur;
    if (progress < 1) return;
    const fits = (u: typeof goal) => u && isAwake(u) && hyp(u.pos[0] - s.pos[0], u.pos[2] - s.pos[2]) <= s.r;
    const crook = fits(goal) ? goal : units(w).find(fits);
    if (crook && reach(w, s, crook, 0, 0, true)) landed(w, s);
    turnInto(s, "trap", 0.46);
  },
};
