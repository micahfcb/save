import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { isAwake } from "../world.ts";
import { ahead, busy, inReach, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** Three folded paper stars can pin three different crooks along real flight paths. */
const SPEED = 18.25, RANGE = 9.75, Y = 0.83;

export const shuriken: Power = {
  again: 3.35, reach: { range: RANGE, speed: SPEED, ground: true, lids: true },
  start(w, u, use, target) {
    const targets = inReach(w, u, shuriken, target).slice(0, 3);
    busy(u, 0.29);
    for (const c of targets) {
      const [x, z] = ahead(u, c, SPEED), h = headingOf(x - u.pos[0], z - u.pos[2]);
      const s = shoot(w, use, "fly", [u.pos[0], Y, u.pos[2]], h, 0.56, 0.82, RANGE + 1.2, c.id);
      s.vel[0] = dirX(h) * SPEED;
      s.vel[2] = dirZ(h) * SPEED;
    }
    if (!targets.length) shoot(w, use, "fade", [u.pos[0], Y, u.pos[2]], u.heading, 0.56, 0.18);
  },
  step(w, s) {
    const c = w.byId.get(s.goal);
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "pin") {
      if (!c || s.t >= s.dur) turnInto(s, "fade", 0.25);
      else s.pos = [c.pos[0] + dirX(s.heading + Math.PI) * 0.35, Y, c.pos[2] + dirZ(s.heading + Math.PI) * 0.35];
      return;
    }
    if (!c || !isAwake(c) || s.t >= s.dur || s.gone >= s.far) {
      turnInto(s, "fade", 0.23);
      return;
    }
    const dx = c.pos[0] - s.pos[0], dz = c.pos[2] - s.pos[2], time = hyp(dx, dz) / SPEED;
    s.heading = turnTo(s.heading, headingOf(dx + c.vel[0] * time, dz + c.vel[2] * time), STEP * 8.1);
    const x = dirX(s.heading), z = dirZ(s.heading);
    const go = cast(w.ground, s.pos[0], s.pos[2], x, z, SPEED * STEP, 0.34, "ball");
    s.pos[0] += x * go;
    s.pos[2] += z * go;
    s.vel[0] = x * SPEED;
    s.vel[2] = z * SPEED;
    s.gone += go;
    if (hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) <= 0.91) {
      if (reach(w, s, c, x, z)) {
        s.units = [c.id];
        landed(w, s);
        turnInto(s, "pin", 0.73);
      } else turnInto(s, "fade", 0.23);
    } else if (go < SPEED * STEP - 0.001) turnInto(s, "fade", 0.23);
  },
};
