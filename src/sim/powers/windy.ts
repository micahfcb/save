import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { headingOf, hyp, wrap } from "../math.ts";
import { isAwake, units } from "../world.ts";
import { busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const RADIUS = 6.65, TURN = 0.82, WIDTH = 0.33, CAP = 4;
const SPEED = Math.PI * 2 / TURN;

export const windy: Power = {
  again: 2.75, reach: { range: RADIUS, speed: Infinity, ground: true, lids: true }, over: true,
  start(w, u, use, goal) {
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, 0.28);
    shoot(w, use, "spin", [u.pos[0], 0.6, u.pos[2]], u.heading, RADIUS, TURN);
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const n = Math.min(STEP, Math.max(0, TURN - s.t + STEP)), before = s.use.hits;
    s.heading += SPEED * n;
    for (const c of units(w)) {
      if (s.use.hits >= CAP) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const dx = c.pos[0] - s.pos[0], dz = c.pos[2] - s.pos[2], d = hyp(dx, dz);
      if (d > s.r || Math.abs(wrap(headingOf(dx, dz) - s.heading)) > WIDTH) continue;
      if (d > 0.55 && cast(w.ground, s.pos[0], s.pos[2], dx / d, dz / d, d, 0.22, "ball") < d - 0.01) continue;
      if (reach(w, s, c, dx, dz, true)) (s.units ??= []).push(c.id);
    }
    if (s.use.hits > before) landed(w, s);
    if (s.t >= TURN) turnInto(s, "fade", 0.30);
  },
};
