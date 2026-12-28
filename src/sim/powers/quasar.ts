import { STEP } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { TAU, headingOf, hyp, wrap } from "../math.ts";
import { isAwake, units } from "../world.ts";
import { busy, landed, shoot, type Power } from "./shared.ts";

/**
 * `beam` 0.9: the lighthouse on his head sends out a beam of cool white light that turns once around him, clockwise from the marked one on. Whomever it touches is dazzled, up to four, lids too.
 * `pos` is he, `heading` the beam now, `r` how far it reaches.
 */
export const LIGHT = { r: 6.8, many: 4 };
const TURN = 0.9;

export const quasar: Power = {
  again: 2.4, tied: true, over: true, reach: { range: LIGHT.r, speed: 40, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, 0.4);
    const h = goal ? headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]) : u.heading;
    shoot(w, use, "beam", [u.pos[0], 0, u.pos[2]], h - 0.3, LIGHT.r, TURN);
  },
  step(w, s) {
    const u = w.byId.get(s.by);
    if (!u || s.t >= s.dur) {
      s.act = "";
      return;
    }
    s.pos[0] = u.pos[0];
    s.pos[2] = u.pos[2];
    const step = (TAU / TURN) * STEP, before = s.use.hits;
    for (const c of units(w)) {
      if (s.use.hits >= LIGHT.many) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], off = wrap(headingOf(x, z) - s.heading);
      if (hyp(x, z) > LIGHT.r || off < -0.08 || off > step + 0.08) continue;
      s.met.add(c.id);
      makeDizzy(w, c);
      s.use.hits++;
    }
    s.heading += step;
    if (s.use.hits > before) landed(w, s);
  },
};
