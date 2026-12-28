import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { isAwake } from "../world.ts";
import { ahead, busy, inReach, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** Roll up to five acorns toward different crooks. Each real acorn trips one. */
const SPEED = 15.9, RANGE = 9.4, Y = 0.38;

export const nutty: Power = {
  again: 3.85, reach: { range: RANGE, speed: SPEED, ground: true, lids: true },
  start(w, u, use, target) {
    const targets = inReach(w, u, nutty, target).slice(0, 5);
    busy(u, 0.28);
    for (const c of targets) {
      const [x, z] = ahead(u, c, SPEED), h = headingOf(x - u.pos[0], z - u.pos[2]);
      const shot = shoot(w, use, "roll", [u.pos[0], Y, u.pos[2]], h, 0.48, 0.86, RANGE + 1.1, c.id);
      shot.vel[0] = dirX(h) * SPEED;
      shot.vel[2] = dirZ(h) * SPEED;
    }
    if (!targets.length) shoot(w, use, "fade", [u.pos[0], Y, u.pos[2]], u.heading, 0.48, 0.17);
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const c = w.byId.get(s.goal);
    if (!c || !isAwake(c) || s.t >= s.dur || s.gone >= s.far) {
      turnInto(s, "fade", 0.24);
      return;
    }
    const dx = c.pos[0] - s.pos[0], dz = c.pos[2] - s.pos[2], time = hyp(dx, dz) / SPEED;
    s.heading = turnTo(s.heading, headingOf(dx + c.vel[0] * time, dz + c.vel[2] * time), STEP * 7.8);
    const x = dirX(s.heading), z = dirZ(s.heading);
    const go = cast(w.ground, s.pos[0], s.pos[2], x, z, SPEED * STEP, 0.33, "ball");
    s.pos[0] += x * go;
    s.pos[2] += z * go;
    s.vel[0] = x * SPEED;
    s.vel[2] = z * SPEED;
    s.gone += go;
    if (hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) <= 0.89) {
      if (reach(w, s, c, x, z)) {
        s.units = [c.id];
        landed(w, s);
      }
      turnInto(s, "fade", 0.25);
    } else if (go < SPEED * STEP - 0.001) turnInto(s, "fade", 0.25);
  },
};
