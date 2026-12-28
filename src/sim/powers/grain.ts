import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { isAwake } from "../world.ts";
import { ahead, busy, inReach, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** Three separate soft clumps stick to the crooks they actually reach. */
const SPEED = 16.3, RANGE = 9.3, START = 0.86;

export const grain: Power = {
  again: 3.4, reach: { range: RANGE, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    const targets = inReach(w, u, grain, goal).slice(0, 3);
    busy(u, 0.29);
    for (const c of targets) {
      const [x, z] = ahead(u, c, SPEED);
      const travel = hyp(x - u.pos[0], z - u.pos[2]);
      const h = headingOf(x - u.pos[0], z - u.pos[2]);
      const shot = shoot(w, use, "lob", [u.pos[0], START, u.pos[2]], h, 0.69, travel / SPEED + 0.29, RANGE + 1.2, c.id);
      shot.vel[0] = dirX(h) * SPEED;
      shot.vel[2] = dirZ(h) * SPEED;
    }
    if (!targets.length) shoot(w, use, "fade", [u.pos[0], START, u.pos[2]], u.heading, 0.69, 0.19);
  },
  step(w, s) {
    const c = w.byId.get(s.goal);
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "glue") {
      if (!c || s.t >= s.dur) turnInto(s, "fade", 0.23);
      else s.pos = [c.pos[0], 0.18, c.pos[2]];
      return;
    }
    if (!c || !isAwake(c) || s.t >= s.dur || s.gone >= s.far) {
      turnInto(s, "fade", 0.22);
      return;
    }
    const dx = c.pos[0] - s.pos[0], dz = c.pos[2] - s.pos[2], d = hyp(dx, dz) / SPEED;
    s.heading = turnTo(s.heading, headingOf(dx + c.vel[0] * d, dz + c.vel[2] * d), STEP * 8.9);
    const x = dirX(s.heading), z = dirZ(s.heading);
    const go = cast(w.ground, s.pos[0], s.pos[2], x, z, SPEED * STEP, 0.36, "ball");
    s.pos[0] += x * go;
    s.pos[2] += z * go;
    const fraction = Math.min(1, s.t / (s.dur - 0.14));
    s.pos[1] = START * (1 - fraction) + 0.86 * Math.sin(Math.PI * fraction);
    s.vel[0] = x * SPEED;
    s.vel[2] = z * SPEED;
    s.gone += go;
    if (hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) <= 0.93) {
      if (reach(w, s, c, x, z)) {
        s.pos = [c.pos[0], 0.18, c.pos[2]];
        s.units = [c.id];
        landed(w, s);
        turnInto(s, "glue", 0.72);
      } else turnInto(s, "fade", 0.22);
    } else if (go < SPEED * STEP - 0.001) turnInto(s, "fade", 0.22);
  },
};
