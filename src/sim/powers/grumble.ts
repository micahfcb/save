/** A soft gold bubble floats to the crook and pops, stunning nearby crooks. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 13.8, FAR = 9.45, RADIUS = 0.82, POP = 0.28;

function pop(w: Parameters<Power["step"]>[0], s: Shot): void {
  for (const c of units(w)) {
    if (s.use.hits >= 2) break;
    if (!isAwake(c) || s.met.has(c.id) || flatDist(s.pos, c.pos) > 1.48) continue;
    const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z);
    if (d > 0.07 && cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, 0.23, "ball") < d - 0.08) continue;
    if (reach(w, s, c, 0, 0, true)) landed(w, s);
  }
  turnInto(s, "pop", POP);
}

export const grumble: Power = {
  again: 2.35, over: true, reach: { range: 8.85, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.26);
    const s = shoot(w, use, "float", [u.pos[0], 0.67, u.pos[2]], u.heading, RADIUS, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "pop") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 3.1, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), [x, , z] = s.pos;
    const max = Math.max(0, Math.min(s.far - s.gone, SPEED * STEP));
    const d = cast(w.ground, x, z, dx, dz, max, 0.43, "ball");
    s.gone += d;
    s.pos = [x + dx * d, 0.67 + 0.64 * Math.sin((s.gone / FAR) * Math.PI * 0.78), z + dz * d];
    for (const c of units(w)) {
      if (!isAwake(c)) continue;
      const along = clamp((c.pos[0] - x) * dx + (c.pos[2] - z) * dz, 0, d);
      const ox = x + dx * along, oz = z + dz * along;
      const nearX = c.pos[0] - ox, nearZ = c.pos[2] - oz, near = hyp(nearX, nearZ);
      if (near > RADIUS + CROOK_R) continue;
      if (near > 0.07 && cast(w.ground, ox, oz, nearX / near, nearZ / near, near, 0.23, "ball") < near - 0.08) continue;
      if (reach(w, s, c, dx, dz, true)) landed(w, s);
      pop(w, s);
      return;
    }
    if (d < max - 0.01 || s.gone >= s.far - 0.01 || s.t >= s.dur) pop(w, s);
  },
};
