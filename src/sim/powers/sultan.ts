/** A braced sand wall releases a shallow breaker that can catch a short row of crooks. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 12.4, RANGE = 9.5, FAR = 10.6, BRACE = .20, MAX = 3;

export const sultan: Power = {
  again: 3.2, reach: { range: RANGE, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, .27);
    shoot(w, use, "wall", [u.pos[0], .12, u.pos[2]], u.heading, 1.03, BRACE, FAR, goal?.id);
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "wall") {
      if (s.t < s.dur) return;
      turnInto(s, "wave", FAR / SPEED + STEP);
    }

    bend(w, s, 4.6, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    s.vel[0] = dx * SPEED;
    s.vel[2] = dz * SPEED;
    const go = cast(w.ground, x, z, dx, dz, Math.min(SPEED * STEP, s.far - s.gone), .43, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    let stopped = go < SPEED * STEP - .001 || s.gone >= s.far || s.t >= s.dur;
    for (const u of units(w)) {
      if (s.use.hits >= MAX) break;
      if (!isAwake(u) || s.met.has(u.id) || distToLine(u.pos[0], u.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (reach(w, s, u, dx, dz)) landed(w, s);
      else {
        stopped = true;
        break;
      }
    }
    if (stopped || s.use.hits >= MAX) turnInto(s, "fade", .24);
  },
};
