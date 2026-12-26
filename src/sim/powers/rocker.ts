import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { BALL, CROOK_R } from "../tuning.ts";
import { isAwake, setAct, units } from "../world.ts";
import { ahead, bend, busy, landed, shoot, turnInto, type Power } from "./shared.ts";

/**
 * He strikes his strings, and a wall of sound rolls out before him.
 * `chord` 0.62: its front is an arc, `pos` its middle. It runs 8 m along `heading` and gets wider, `r` is half of its width, 1.2 to 2.8 m. It sweeps up to four before it and pushes them together, lids too. `units` = they, act "carried".
 * `heap` 0.5: at its end they lie on one heap, dizzy, within 1 m of `pos`. A wall ends it earlier.
 */
const FAR = 8;
const TIME = 0.62;
const SPEED = FAR / TIME;
const WIDE = [1.2, 2.8];
const MOST = 4;

export const rocker: Power = {
  tied: true, holds: true, over: true, again: 2.5, reach: { range: 7, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.5);
    const s = shoot(w, use, "chord", [u.pos[0], 0, u.pos[2]], u.heading, WIDE[0], TIME, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
    s.units = [];
  },
  step(w, s) {
    if (s.act === "heap") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (!s.units!.length) bend(w, s, 3, SPEED);
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    const go = cast(w.ground, s.pos[0], s.pos[2], dx, dz, SPEED * STEP, BALL.r, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    s.r = WIDE[0] + (WIDE[1] - WIDE[0]) * Math.min(1, s.gone / (FAR * 0.6));
    for (const c of units(w)) {
      if (s.units!.length >= MOST || !isAwake(c)) continue;
      const x = c.pos[0] - s.pos[0];
      const z = c.pos[2] - s.pos[2];
      const along = x * dx + z * dz;
      if (Math.abs(x * -dz + z * dx) > s.r || along > 0.55 || along < -SPEED * STEP * 2 - 0.7) continue;
      calm(w, c);
      setAct(c, "carried");
      c.carriedBy = s.by;
      s.units!.push(c.id);
    }
    const all = s.units!.map((id) => w.byId.get(id)!);
    all.forEach((c, i) => {
      // Pushed along before it, and together.
      const side = all.length > 1 ? ((i % 2) - 0.5) * 1 : 0;
      const on = 0.3 - (i >> 1) * 0.8;
      const gx = s.pos[0] + dx * on - dz * side - c.pos[0];
      const gz = s.pos[2] + dz * on + dx * side - c.pos[2];
      const d = hyp(gx, gz);
      const k = d < 1e-6 ? 0 : Math.min(1, ((SPEED + 4) * STEP) / d);
      c.pos[0] += gx * k;
      c.pos[2] += gz * k;
      c.heading += (i % 2 ? 7 : -7) * STEP;
    });
    if (go >= SPEED * STEP - 1e-9 && s.gone < s.far - 1e-6) return;
    for (const c of all) {
      c.carriedBy = undefined;
      pushOut(w.ground, c.pos, CROOK_R);
      makeDizzy(w, c);
    }
    s.use.hits = all.length;
    s.units = [];
    turnInto(s, "heap", 0.5);
    if (all.length) landed(w, s);
  },
};
