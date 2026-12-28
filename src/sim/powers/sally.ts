import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { isAwake } from "../world.ts";
import { ahead, busy, inReach, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** The ribbon travels from Sally, then winds separately around up to three crooks. */
const SPEED = 16, RANGE = 9.7, ROUND = 0.55;

export const sally: Power = {
  again: 3.5, over: true, reach: { range: RANGE, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    const targets = inReach(w, u, sally, goal).slice(0, 3);
    busy(u, 0.31);
    for (const c of targets) {
      const [x, z] = ahead(u, c, SPEED);
      const h = headingOf(x - u.pos[0], z - u.pos[2]);
      const s = shoot(w, use, "cast", [u.pos[0], 0.54, u.pos[2]], h, 0.62, 0.83, RANGE + 1.8, c.id);
      s.vel[0] = dirX(h) * SPEED;
      s.vel[2] = dirZ(h) * SPEED;
    }
    if (!targets.length) shoot(w, use, "fade", [u.pos[0], 0.54, u.pos[2]], u.heading, 0.62, 0.19);
  },
  step(w, s) {
    const c = w.byId.get(s.goal);
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "coil") {
      if (!c || s.t >= s.dur) {
        turnInto(s, "fade", 0.26);
        return;
      }
      s.heading += 2 * Math.PI * STEP / ROUND;
      s.pos = [c.pos[0] + dirX(s.heading) * 0.93, 0.55, c.pos[2] + dirZ(s.heading) * 0.93];
      return;
    }
    if (!c || !isAwake(c) || s.t >= s.dur || s.gone >= s.far) {
      turnInto(s, "fade", 0.26);
      return;
    }
    const dx = c.pos[0] - s.pos[0], dz = c.pos[2] - s.pos[2];
    const d = hyp(dx, dz), future = d / SPEED * 0.86;
    const target = headingOf(dx + c.vel[0] * future, dz + c.vel[2] * future);
    s.heading = turnTo(s.heading, target, 10.5 * STEP);
    const x = dirX(s.heading), z = dirZ(s.heading);
    const travel = cast(w.ground, s.pos[0], s.pos[2], x, z, SPEED * STEP, 0.38, "ball");
    s.pos[0] += x * travel;
    s.pos[2] += z * travel;
    s.vel[0] = x * SPEED;
    s.vel[2] = z * SPEED;
    s.gone += travel;
    if (hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) <= 1.02) {
      s.heading = headingOf(s.pos[0] - c.pos[0], s.pos[2] - c.pos[2]);
      s.units = [c.id];
      reach(w, s, c, x, z, true);
      landed(w, s);
      turnInto(s, "coil", ROUND);
    } else if (travel < SPEED * STEP - 0.001) turnInto(s, "fade", 0.26);
  },
};
