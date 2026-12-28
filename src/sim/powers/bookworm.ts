/** Three gilt books tumble out in a short fan and knock several crooks dizzy. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 15.9, FAR = 9.8, MOST = 3;

export const bookworm: Power = {
  again: 2.39, over: true, reach: { range: 8.85, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.3);
    for (const offset of [0, -0.19, 0.19]) {
      const h = u.heading + offset;
      const p = [u.pos[0] + dirX(h + Math.PI / 2) * offset * 2.4, 0.53, u.pos[2] + dirZ(h + Math.PI / 2) * offset * 2.4] as [number, number, number];
      const s = shoot(w, use, "tumble", p, h, 0.59, FAR / SPEED, FAR, offset === 0 ? goal?.id : undefined);
      s.vel[0] = dirX(h) * SPEED;
      s.vel[2] = dirZ(h) * SPEED;
    }
  },
  step(w, s) {
    if (s.act === "fall") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 1.6, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), [x, , z] = s.pos;
    const length = Math.max(0, Math.min(s.far - s.gone, SPEED * STEP));
    const moved = cast(w.ground, x, z, dx, dz, length, 0.39, "ball");
    s.gone += moved;
    s.pos = [x + dx * moved, 0.52 + 0.57 * Math.abs(Math.sin(s.gone * 0.91)), z + dz * moved];
    for (const c of units(w)) {
      if (s.use.hits >= MOST) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const along = clamp((c.pos[0] - x) * dx + (c.pos[2] - z) * dz, 0, moved);
      const ox = x + dx * along, oz = z + dz * along;
      const sideX = c.pos[0] - ox, sideZ = c.pos[2] - oz, d = hyp(sideX, sideZ);
      if (d > s.r + CROOK_R) continue;
      if (d > 0.07 && cast(w.ground, ox, oz, sideX / d, sideZ / d, d, 0.24, "ball") < d - 0.08) continue;
      if (reach(w, s, c, dx, dz, true)) landed(w, s);
      turnInto(s, "fall", 0.25);
      return;
    }
    if (moved < length - 0.01 || s.gone >= s.far - 0.001 || s.t >= s.dur || s.use.hits >= MOST) turnInto(s, "fall", 0.25);
  },
};
