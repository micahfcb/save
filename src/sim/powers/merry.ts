import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, inReach, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** Three miniature horses pick their own runs. A crook can meet this gallop only once. */
const SPEED = 16.6, FAR = 11, SIZE = .64;

export const merry: Power = {
  again: 3.05, reach: { range: 10.6, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    const targets = inReach(w, u, merry, goal).slice(0, 3);
    const met = new Set<number>();
    busy(u, .37);
    for (const [i, offset] of [0, -.27, .27].entries()) {
      const c = targets[i];
      let heading = u.heading + offset;
      if (c) {
        const [x, z] = ahead(u, c, SPEED);
        heading = headingOf(x - u.pos[0], z - u.pos[2]);
      }
      const s = shoot(w, use, "gallop", [u.pos[0], .16, u.pos[2]], heading, SIZE, FAR / SPEED, FAR, c?.id);
      s.vel[0] = dirX(heading) * SPEED;
      s.vel[2] = dirZ(heading) * SPEED;
      s.met = met;
    }
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, .95, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const step = Math.min(SPEED * STEP, s.far - s.gone);
    const moved = cast(w.ground, x, z, dx, dz, step, .43, "ball");
    s.pos[0] += dx * moved;
    s.pos[2] += dz * moved;
    s.gone += moved;
    let done = moved < step - 1e-7 || s.gone >= s.far - 1e-7;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (reach(w, s, c, dx, dz)) landed(w, s);
      done = true;
      break;
    }
    if (done) turnInto(s, "fade", .27);
  },
};
