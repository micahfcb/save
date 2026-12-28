/** Three woolly charges run from the crow, stopping against actual walls. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 15.7, FAR = 9.9, MOST = 3;

export const cockle: Power = {
  again: 2.5, over: true, reach: { range: 9.1, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.32);
    for (const side of [0, -1, 1]) {
      const h = u.heading + side * 0.192, offset = side * 0.43;
      const s = shoot(w, use, "charge", [u.pos[0] + dirX(h + Math.PI / 2) * offset, 0,
        u.pos[2] + dirZ(h + Math.PI / 2) * offset], h, 0.65, FAR / SPEED, FAR, side ? undefined : goal?.id);
      s.vel[0] = dirX(h) * SPEED;
      s.vel[2] = dirZ(h) * SPEED;
    }
  },
  step(w, s) {
    if (s.act === "vanish") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 1.5, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), [x, , z] = s.pos;
    const length = Math.max(0, Math.min(s.far - s.gone, SPEED * STEP));
    const moved = cast(w.ground, x, z, dx, dz, length, 0.48, "ball");
    s.gone += moved;
    s.pos = [x + dx * moved, 0.11 + 0.27 * Math.abs(Math.sin(s.gone * 1.1)), z + dz * moved];
    for (const c of units(w)) {
      if (s.use.hits >= MOST) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const along = clamp((c.pos[0] - x) * dx + (c.pos[2] - z) * dz, 0, moved);
      const ox = x + dx * along, oz = z + dz * along;
      const dX = c.pos[0] - ox, dZ = c.pos[2] - oz, d = hyp(dX, dZ);
      if (d > s.r + CROOK_R) continue;
      if (d > 0.07 && cast(w.ground, ox, oz, dX / d, dZ / d, d, 0.25, "ball") < d - 0.08) continue;
      if (reach(w, s, c, dx, dz, true)) landed(w, s);
      turnInto(s, "vanish", 0.25);
      return;
    }
    if (moved < length - 0.01 || s.gone >= s.far - 0.001 || s.t >= s.dur || s.use.hits >= MOST) turnInto(s, "vanish", 0.25);
  },
};
