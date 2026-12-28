import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, wrap } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, type Power } from "./shared.ts";

/**
 * His small hose. `spray` 0.75: blue water that he swings once from side to side over the marked one, `heading` is where it points now, `r` how long it is, `pos` his place.
 * Everybody whom it touches is washed away a little and goes dizzy. The water comes over a lid too.
 */
export const JET = { far: 7.5, wide: 0.72, grow: 0.12, time: 0.75 };
/** So wide is the water at its end, half of it in radians. */
const HALF = 0.10;

export const blaze: Power = {
  again: 2.9, over: true, tied: true, reach: { range: JET.far, speed: 24, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, 24);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, JET.time * 0.8);
    const s = shoot(w, use, "spray", u.pos, u.heading, 0, JET.time, 0, goal?.id ?? 0);
    // `gone` keeps the middle of the swing.
    s.gone = u.heading;
  },
  step(w, s) {
    const u = w.byId.get(s.by);
    if (u) s.pos = [...u.pos];
    const k = Math.min(1, s.t / s.dur);
    // It starts in the middle, so that the marked one is wet first, then it swings to both sides.
    s.heading = wrap(s.gone + Math.sin(k * Math.PI * 2) * JET.wide);
    s.r = cast(w.ground, s.pos[0], s.pos[2], dirX(s.heading), dirZ(s.heading), JET.far * Math.min(1, s.t / JET.grow), 0.1, "ball");
    const before = s.use.hits;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const dx = c.pos[0] - s.pos[0];
      const dz = c.pos[2] - s.pos[2];
      const d = hyp(dx, dz);
      if (d > s.r + CROOK_R || Math.abs(wrap(headingOf(dx, dz) - s.heading)) > HALF + Math.atan2(CROOK_R, Math.max(CROOK_R, d))) continue;
      reach(w, s, c, 0, 0, true);
    }
    if (s.use.hits > before) landed(w, s);
    if (s.t + STEP >= s.dur) s.act = "";
  },
};
