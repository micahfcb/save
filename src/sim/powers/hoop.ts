import { STEP } from "../../contract.ts";
import { nextOne } from "../levels/court.ts";
import { headingOf, hyp } from "../math.ts";
import { busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * A blue ball that bounces from head to head, lids too, up to three. `hop` 0.34: from one head to the next, `goal` is whom it flies to, `pos` its middle. `away` 0.5: it bounces off and is gone.
 * One "hit" for each head. Nobody marked: it bounces three times straight ahead.
 */
export const BOUNCE = { far: 8.5, next: 5.5, most: 3, time: 0.34, high: 1.9, speed: 20 };

export const hoop: Power = {
  again: 3.4, over: true, reach: { range: BOUNCE.far, speed: BOUNCE.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, 0.35);
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    shoot(w, use, "hop", [u.pos[0], 2, u.pos[2]], u.heading, 0.45, goal ? BOUNCE.time : 0.9, BOUNCE.far, goal?.id ?? 0);
  },
  step(w, s) {
    const k = Math.min(1, s.t / s.dur);
    if (s.act === "away") {
      s.pos[0] += s.vel[0] * STEP;
      s.pos[2] += s.vel[2] * STEP;
      s.pos[1] = 1.6 * (1 - k * k) + Math.sin(k * Math.PI) * 1.2;
      if (k >= 1) s.act = "";
      return;
    }
    const c = w.byId.get(s.goal);
    if (!c) {
      s.pos[0] += Math.sin(s.heading) * 8 * STEP;
      s.pos[2] -= Math.cos(s.heading) * 8 * STEP;
      s.pos[1] = Math.abs(Math.cos(k * Math.PI * 1.5)) * 1.8;
      if (k >= 1) s.act = "";
      return;
    }
    // The rest of the way in the rest of the time, wherever he runs to.
    const left = Math.max(STEP, s.dur - s.t + STEP);
    const dx = c.pos[0] - s.pos[0];
    const dz = c.pos[2] - s.pos[2];
    s.pos[0] += dx * Math.min(1, STEP / left);
    s.pos[2] += dz * Math.min(1, STEP / left);
    s.pos[1] = 1.7 + Math.sin(k * Math.PI) * BOUNCE.high;
    if (hyp(dx, dz) > 0.1) s.heading = headingOf(dx, dz);
    if (k < 1) return;
    reach(w, s, c, dx, dz, true);
    landed(w, s);
    const next = s.met.size < BOUNCE.most ? nextOne(w, s.pos, BOUNCE.next, (id) => s.met.has(id)) : undefined;
    if (next) {
      s.goal = next.id;
      s.t = 0;
      s.dur = BOUNCE.time;
      return;
    }
    turnInto(s, "away", 0.5);
    s.vel[0] = Math.sin(s.heading) * 3;
    s.vel[2] = -Math.cos(s.heading) * 3;
  },
};
