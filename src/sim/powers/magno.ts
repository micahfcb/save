/** The powered magnet gathers up to three crooks with metal fittings and drops them in a heap. */
import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { setAct } from "../world.ts";
import { busy, inReach, landed, shoot, turnInto, type Power } from "./shared.ts";

const DRAW = 0.62, DROP = 0.28, RANGE = 8.65, SPEED = 9.9;

export const magno: Power = {
  again: 2.48, over: true, tied: true, holds: true,
  reach: { range: RANGE, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    const into = inReach(w, u, magno, goal).slice(0, 3);
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, 0.31);
    const s = shoot(w, use, "draw", [u.pos[0], 1.16, u.pos[2]], u.heading, 0.94, DRAW);
    s.units = into.map((c) => {
      calm(w, c);
      setAct(c, "carried");
      return c.id;
    });
  },
  step(w, s) {
    if (s.act === "drop") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const u = w.byId.get(s.by), k = clamp(s.t / s.dur, 0, 1);
    if (u) {
      s.pos[0] = u.pos[0];
      s.pos[2] = u.pos[2];
    }
    for (const id of s.units ?? []) {
      const c = w.byId.get(id);
      if (!c || c.act !== "carried") continue;
      const dx = s.pos[0] - c.pos[0], dz = s.pos[2] - c.pos[2], d = hyp(dx, dz), stop = 1.85;
      if (d > stop) {
        const move = cast(w.ground, c.pos[0], c.pos[2], dx / d, dz / d, Math.min(d - stop, SPEED * STEP), CROOK_R, "walk");
        c.pos[0] += dx / d * move;
        c.pos[2] += dz / d * move;
        c.heading = headingOf(dx, dz);
      }
      c.pos[1] = 0.91 * Math.sin(k * Math.PI);
      if (k < 1) continue;
      c.pos[1] = 0;
      makeDizzy(w, c);
      s.use.hits++;
      landed(w, s);
    }
    if (k === 1) turnInto(s, "drop", DROP);
  },
};
