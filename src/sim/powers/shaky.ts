/** Shaky sprays whipped cream. A crook splashed by it slides back and falls dizzy. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type World } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 17.4, FAR = 10.2, MOST = 3, SLIDE = 8.2, DRIP = 0.32;

function slide(w: World, s: Shot): void {
  for (const id of s.units ?? []) {
    const c = w.byId.get(id);
    if (!c || c.act !== "dizzy" || c.t > 0.31) continue;
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    const speed = SLIDE * (1 - c.t / 0.34);
    const moved = cast(w.ground, c.pos[0], c.pos[2], dx, dz, speed * STEP, CROOK_R, "walk");
    c.pos[0] += dx * moved;
    c.pos[2] += dz * moved;
  }
}

export const shaky: Power = {
  again: 2.33, over: true, reach: { range: 9.3, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.28);
    const s = shoot(w, use, "spray", [u.pos[0], 0.86, u.pos[2]], u.heading, 0.46, FAR / SPEED, FAR, goal?.id);
    s.units = [];
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    slide(w, s);
    if (s.act === "drip") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 2.0, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), [x, , z] = s.pos;
    const distance = Math.max(0, Math.min(s.far - s.gone, SPEED * STEP));
    const d = cast(w.ground, x, z, dx, dz, distance, 0.34, "ball");
    s.gone += d;
    const k = clamp(s.gone / FAR, 0, 1);
    s.r = 0.46 + 0.67 * k;
    s.pos = [x + dx * d, 0.86 + 0.28 * Math.sin(Math.PI * k), z + dz * d];
    for (const c of units(w)) {
      if (s.use.hits >= MOST) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const along = clamp((c.pos[0] - x) * dx + (c.pos[2] - z) * dz, 0, d);
      const ox = x + dx * along, oz = z + dz * along;
      const vx = c.pos[0] - ox, vz = c.pos[2] - oz, gap = hyp(vx, vz);
      if (gap > s.r + CROOK_R) continue;
      if (gap > 0.075 && cast(w.ground, ox, oz, vx / gap, vz / gap, gap, 0.24, "ball") < gap - 0.08) continue;
      if (reach(w, s, c, dx, dz, true)) {
        s.units!.push(c.id);
        landed(w, s);
      }
    }
    if (d < distance - 0.01 || s.gone >= s.far - 0.001 || s.t >= s.dur || s.use.hits >= MOST) turnInto(s, "drip", DRIP);
  },
};
