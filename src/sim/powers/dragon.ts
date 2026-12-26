import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * The party blower. `poke` 0.25: the paper roll shoots out 8 m, straight through all in its way, `pos` = its tip, r 0.7 = half its width. A wall stops it, a lid does not stop it but saves the one behind it.
 * `back` 0.25: it rolls up again. As it begins, the wind blows those away who stand within 2.6 m of the roll. They are not dizzy.
 */
const POKE = 0.25;
const FAR = 8;
const SPEED = FAR / POKE;
const WIND = { r: 2.6, speed: 13 };

export const dragon: Power = {
  again: 2.4, tied: true, reach: { range: FAR, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, POKE * 2);
    const s = shoot(w, use, "poke", [u.pos[0], 1, u.pos[2]], u.heading, 0.7, POKE, FAR);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "back") {
      const k = Math.min(1, STEP / Math.max(STEP, s.dur - s.t + STEP));
      for (let i = 0; i < 3; i += 2) {
        const step = (u.pos[i] - s.pos[i]) * k;
        s.pos[i] += step;
        s.vel[i] = step / STEP;
      }
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    const x = s.pos[0];
    const z = s.pos[2];
    const go = cast(w.ground, x, z, dx, dz, SPEED * STEP, 0.4, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (reach(w, s, c, dx, dz)) landed(w, s);
    }
    if (go >= SPEED * STEP - 1e-9 && s.gone < s.far - 1e-6) return;
    for (const c of units(w)) {
      // Whoever winds up or jumps is not stopped: his sign stays true.
      if (!isAwake(c) || c.act === "windup" || c.act === "lunge" || distToLine(c.pos[0], c.pos[2], u.pos[0], u.pos[2], s.pos[0], s.pos[2]) > WIND.r) continue;
      const ox = c.pos[0] - u.pos[0];
      const oz = c.pos[2] - u.pos[2];
      const l = hyp(ox, oz) || 1;
      c.mind.vx = (ox / l) * WIND.speed;
      c.mind.vz = (oz / l) * WIND.speed;
    }
    turnInto(s, "back", POKE);
  },
};
