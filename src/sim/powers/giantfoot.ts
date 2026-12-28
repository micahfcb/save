import { STEP } from "../../contract.ts";
import { isFree } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { flatDist, isAwake, units } from "../world.ts";
import { busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** Up to two little boots land on separate crooks, then hop away. */
const HEIGHT = 4.2, FALL = 0.47, RANGE = 9.7, SOLE = 1.52;

export const giantfoot: Power = {
  again: 2.68, over: true, reach: { range: RANGE, speed: 0, ground: false, lids: false },
  start(w, u, use, goal) {
    const near = (c: typeof u) => c === goal ? -1 : flatDist(u.pos, c.pos);
    const targets = units(w).filter((c) => isAwake(c) && flatDist(u.pos, c.pos) <= RANGE + 0.04)
      .sort((a, b) => near(a) - near(b)).slice(0, 2);
    busy(u, 0.31);
    for (const c of targets) {
      let x = c.pos[0] + c.vel[0] * FALL * 0.73, z = c.pos[2] + c.vel[2] * FALL * 0.73;
      if (!isFree(w.ground, x, z, 0.5)) [x, , z] = c.pos;
      shoot(w, use, "fall", [x, HEIGHT, z], headingOf(c.pos[0] - u.pos[0], c.pos[2] - u.pos[2]), SOLE, FALL, 0, c.id);
    }
    if (!targets.length) shoot(w, use, "fall", [u.pos[0] + dirX(u.heading) * 2.4, HEIGHT, u.pos[2] + dirZ(u.heading) * 2.4], u.heading, SOLE, FALL);
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "stomp") {
      if (s.t >= s.dur) turnInto(s, "fade", 0.27);
      return;
    }
    const c = w.byId.get(s.goal);
    if (c && isAwake(c) && s.t < FALL - 0.115) {
      const look = FALL - s.t, x = c.pos[0] + c.vel[0] * look * 0.73, z = c.pos[2] + c.vel[2] * look * 0.73;
      const dx = x - s.pos[0], dz = z - s.pos[2], d = hyp(dx, dz);
      const k = Math.min(1, 5.7 * STEP / (d || 1));
      if (isFree(w.ground, s.pos[0] + dx * k, s.pos[2] + dz * k, 0.48)) {
        s.pos[0] += dx * k;
        s.pos[2] += dz * k;
      }
    }
    const p = Math.min(1, s.t / s.dur);
    s.pos[1] = HEIGHT * (1 - p * p);
    s.vel[1] = -2 * HEIGHT * p / s.dur;
    if (p < 1) return;
    const fits = (u: typeof c) => u && isAwake(u) && hyp(u.pos[0] - s.pos[0], u.pos[2] - s.pos[2]) <= s.r;
    const hit = fits(c) ? c : units(w).find(fits);
    if (hit && reach(w, s, hit, 0, 0, true)) {
      s.units = [hit.id];
      landed(w, s);
    }
    turnInto(s, "stomp", 0.37);
  },
};
