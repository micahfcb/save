import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** A big letter. `roll` up to 1 s: straight on through a whole row, 13 m at 13 m/s, r 0.9. A wall or a lid stops it. `burst` 0.3. */
const SPEED = 13;
const FAR = 13;

export const word: Power = {
  again: 2.4, reach: { range: 12, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.3);
    const s = shoot(w, use, "roll", [u.pos[0], 0, u.pos[2]], u.heading, 0.9, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "burst") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 1.5, SPEED);
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    const x = s.pos[0];
    const z = s.pos[2];
    // It is large, but it fits wherever a ball fits.
    const go = cast(w.ground, x, z, dx, dz, SPEED * STEP, 0.4, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    let stopped = go < SPEED * STEP - 1e-9 || s.gone >= s.far;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (reach(w, s, c, dx, dz)) landed(w, s);
      else stopped = true;
    }
    if (stopped) turnInto(s, "burst", 0.3);
  },
};
