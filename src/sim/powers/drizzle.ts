import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf } from "../math.ts";
import { isAwake, units } from "../world.ts";
import { busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** An expanding rainbow catches crooks in its lane and slides them back down to its base. */
const RANGE = 9.9, SPREAD = 1.78, GROW = 0.56;

export const drizzle: Power = {
  again: 2.43, over: true, reach: { range: RANGE, speed: 14.7, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, 0.29);
    const dx = dirX(u.heading), dz = dirZ(u.heading);
    const far = cast(w.ground, u.pos[0], u.pos[2], dx, dz, RANGE, 0.39, "ball");
    const s = shoot(w, use, "arc", [u.pos[0], 0.22, u.pos[2]], u.heading, SPREAD, GROW, far);
    s.span = s.gone;
  },
  step(w, s) {
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    if (s.act === "fade" && s.t >= s.dur) {
      s.act = "";
      return;
    }
    for (const id of s.units ?? []) {
      const u = w.byId.get(id);
      if (!u || u.act !== "dizzy") continue;
      const ahead = (u.pos[0] - s.pos[0]) * dx + (u.pos[2] - s.pos[2]) * dz;
      const slip = Math.min(Math.max(0, ahead - 0.84), STEP * (s.act === "arc" ? 3.15 : 2.3 * (1 - s.t / s.dur)));
      const d = cast(w.ground, u.pos[0], u.pos[2], -dx, -dz, slip, 0.39, "walk");
      u.pos[0] -= d * dx;
      u.pos[2] -= d * dz;
    }
    if (s.act !== "arc") return;
    s.gone = s.far * Math.min(1, s.t / s.dur);
    s.span = s.gone;
    const maxHits = 3 + ((w.state.setup.power?.drizzle ?? 1) >= 3 ? 1 : 0);
    for (const c of units(w)) {
      if (s.use.hits >= maxHits) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2];
      const forward = x * dx + z * dz, side = Math.abs(x * dz - z * dx);
      if (forward < 0 || forward > s.gone + 0.31 || side > s.r) continue;
      if (reach(w, s, c, dx, dz, true)) {
        (s.units ??= []).push(c.id);
        landed(w, s);
      }
    }
    if (s.t >= s.dur) turnInto(s, "fade", 0.39);
  },
};
