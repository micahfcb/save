import { STEP } from "../../contract.ts";
import { cast, met } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** One flying nut banks once against metal and can hit crooks along both legs. */
const SPEED = 17.3, FAR = 13.3, R = .51, MAX = 3;

export const bolt: Power = {
  again: 3.0, reach: { range: 11, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, .34);
    const s = shoot(w, use, "nut", [u.pos[0], .32, u.pos[2]], u.heading, R, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(s.heading) * SPEED;
    s.vel[2] = dirZ(s.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "nut") bend(w, s, .72, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const step = Math.min(SPEED * STEP, s.far - s.gone);
    const moved = cast(w.ground, x, z, dx, dz, step, R, "ball");
    const blocked = moved < step - 1e-7, nx = met.nx, nz = met.nz;
    s.pos[0] += dx * moved;
    s.pos[2] += dz * moved;
    s.gone += moved;
    s.pos[1] = .32 + Math.sin(Math.PI * s.gone / s.far) * .24;
    for (const c of units(w)) {
      if (s.use.hits >= MAX) break;
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (reach(w, s, c, dx, dz)) landed(w, s);
      else {
        turnInto(s, "fade", .25);
        return;
      }
    }
    if (blocked && s.act === "nut" && hyp(nx, nz) > .8) {
      const dot = dx * nx + dz * nz;
      const rx = dx - 2 * dot * nx, rz = dz - 2 * dot * nz;
      turnInto(s, "ricochet", (s.far - s.gone) / SPEED);
      s.heading = headingOf(rx, rz);
      s.vel[0] = rx * SPEED;
      s.vel[2] = rz * SPEED;
      s.goal = 0;
      s.pos[0] += nx * .025;
      s.pos[2] += nz * .025;
    } else if (blocked || s.gone >= s.far - 1e-7 || s.use.hits >= MAX) turnInto(s, "fade", .25);
  },
};
