/** Three puppet threads can lift a row of crooks before letting them fall dizzy. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { at, setAct } from "../world.ts";
import { busy, inReach, landed, shoot, turnInto, type Power } from "./shared.ts";

const RANGE = 9.1, UP = 1.55, LIFT = 0.68, FADE = 0.24;

export const strings: Power = {
  again: 2.35, over: true, tied: true, holds: true,
  reach: { range: RANGE, speed: 26, ground: true, lids: false },
  start(w, u, use, goal) {
    const caught = inReach(w, u, strings, goal).slice(0, 3);
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, 0.32);
    const s = shoot(w, use, "lift", [u.pos[0], 1.42, u.pos[2]], u.heading, 0.86, LIFT);
    s.units = caught.map((c) => {
      calm(w, c);
      setAct(c, "carried");
      return c.id;
    });
    if (caught[0]) s.pos = at(caught[0].pos);
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const k = clamp(s.t / s.dur, 0, 1);
    const height = UP * Math.sin(Math.PI * k) ** 0.64;
    const u = w.byId.get(s.by);
    for (const id of s.units ?? []) {
      const c = w.byId.get(id);
      if (!c || c.act !== "carried") continue;
      c.pos[1] = height;
      if (u) {
        const dx = u.pos[0] - c.pos[0], dz = u.pos[2] - c.pos[2], d = hyp(dx, dz);
        if (d > 3.1) {
          const move = cast(w.ground, c.pos[0], c.pos[2], dx / d, dz / d, Math.min(d - 3.1, 4.2 * STEP), 0.5, "walk");
          c.pos[0] += dx / d * move;
          c.pos[2] += dz / d * move;
        }
      }
      if (id === s.units?.[0]) s.pos = at(c.pos);
      if (k < 1) continue;
      c.pos[1] = 0;
      makeDizzy(w, c);
      s.use.hits++;
      landed(w, s);
    }
    s.pos[1] = height + 0.38;
    if (k >= 1) turnInto(s, "fade", FADE);
  },
};
