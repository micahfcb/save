import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { approach, clamp, dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, inReach, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** Three staggered tosses bounce onto the ground and roll out. */
const SPEED = 17.5, ROLL = 11.9, AIR = 5.9, FAR = 10.8, R = .60;

export const balance: Power = {
  again: 3.05, reach: { range: 10.5, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    const targets = inReach(w, u, balance, goal).slice(0, 3), met = new Set<number>();
    busy(u, .43);
    for (const [i, fan] of [0, -.30, .30].entries()) {
      const c = targets[i], lead = c ? ahead(u, c, SPEED) : null;
      const heading = lead ? headingOf(lead[0] - u.pos[0], lead[1] - u.pos[2]) : u.heading + fan;
      const s = shoot(w, use, "juggle", [u.pos[0], .97 + i * .08, u.pos[2]], heading, R, AIR / SPEED, FAR, c?.id);
      s.t = -i * .075;
      s.vel[0] = dirX(heading) * SPEED;
      s.vel[2] = dirZ(heading) * SPEED;
      s.met = met;
    }
  },
  step(w, s) {
    if (s.act === "fade") {
      s.pos[1] = approach(s.pos[1], R, STEP * 3.6);
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.t < 0) return;
    const flying = s.act === "juggle", speed = flying ? SPEED : ROLL;
    bend(w, s, 1.08, speed);
    const x = s.pos[0], z = s.pos[2], dx = dirX(s.heading), dz = dirZ(s.heading);
    const step = Math.min(speed * STEP, s.far - s.gone);
    const moved = cast(w.ground, x, z, dx, dz, step, .43, "ball");
    s.pos[0] += dx * moved;
    s.pos[2] += dz * moved;
    s.gone += moved;
    const f = clamp(s.gone / AIR, 0, 1);
    s.pos[1] = flying ? R + .37 * (1 - f) + Math.sin(Math.PI * f) * .86 : R;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > R + CROOK_R) continue;
      if (reach(w, s, c, dx, dz)) landed(w, s);
      turnInto(s, "fade", .25);
      return;
    }
    if (moved < step - 1e-7 || s.gone >= s.far - 1e-7) turnInto(s, "fade", .25);
    else if (flying && s.gone >= AIR) {
      turnInto(s, "roll", (s.far - s.gone) / ROLL);
      s.vel[0] = dx * ROLL;
      s.vel[2] = dz * ROLL;
    }
  },
};
