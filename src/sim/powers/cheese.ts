import { STEP } from "../../contract.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R, HERO } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * The tackle run. `rush` (up to 9.5 m, at 15 m/s): shoulders first he runs straight through everybody, a lid or not, and all of them fall. `pos` is he himself, and nothing can hit him meanwhile.
 * `belly` 0.4: at the end he slides through the snow on his belly.
 */
export const RUSH = { speed: 15, far: 9.5, r: 1.35, belly: 0.4 };

export const cheese: Power = {
  again: 3.2, tied: true, over: true, reach: { range: 8, speed: RUSH.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, RUSH.speed);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    const s = shoot(w, use, "rush", u.pos, u.heading, RUSH.r, 1);
    s.far = cast(w.ground, u.pos[0], u.pos[2], dirX(s.heading), dirZ(s.heading), RUSH.far, HERO.r, "walk");
    s.dur = Math.max(STEP, s.far / RUSH.speed);
    s.vel[0] = dirX(s.heading) * RUSH.speed;
    s.vel[2] = dirZ(s.heading) * RUSH.speed;
    busy(u, s.dur + RUSH.belly);
    u.mind.safe = Math.max(u.mind.safe, 0.3);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "belly") {
      s.pos[0] = u.pos[0];
      s.pos[2] = u.pos[2];
      if (s.t >= s.dur) s.act = "";
      return;
    }
    u.mind.safe = Math.max(u.mind.safe, 0.1);
    const x = s.pos[0];
    const z = s.pos[2];
    const go = Math.min(s.far - s.gone, RUSH.speed * STEP);
    s.gone += go;
    s.pos[0] += dirX(s.heading) * go;
    s.pos[2] += dirZ(s.heading) * go;
    for (const c of units(w)) if (isAwake(c) && !s.met.has(c.id) && distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) < s.r + CROOK_R && reach(w, s, c, 0, 0, true)) landed(w, s);
    if (s.gone >= s.far - 1e-6) pushOut(w.ground, s.pos, HERO.r);
    u.pos[0] = s.pos[0];
    u.pos[2] = s.pos[2];
    if (s.gone < s.far - 1e-6) return;
    u.mind.vx = u.mind.vz = 0;
    turnInto(s, "belly", RUSH.belly);
  },
};
