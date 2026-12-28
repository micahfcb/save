import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck, tough } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { approach, dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** One glob takes one crook and spits him out dizzy. */
const SPEED = 20, FAR = 10.7, R = .65;

export const gloop: Power = {
  again: 2.85, reach: { range: 10.6, speed: SPEED, ground: true, lids: true },
  holds: true,
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, .36);
    const s = shoot(w, use, "glob", [u.pos[0], .65, u.pos[2]], u.heading, R, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "gulp" || s.act === "spit") {
      const c = s.units && w.byId.get(s.units[0]);
      if (c?.act !== "stuck") {
        s.units = [];
        turnInto(s, "fade", .19);
        return;
      }
      if (s.act === "gulp") {
        c.pos[0] = approach(c.pos[0], s.pos[0], STEP * 5.8);
        c.pos[2] = approach(c.pos[2], s.pos[2], STEP * 5.8);
        if (s.t >= s.dur) turnInto(s, "spit", .19);
        return;
      }
      const dx = dirX(s.heading), dz = dirZ(s.heading);
      const travel = cast(w.ground, c.pos[0], c.pos[2], dx, dz, STEP * 4.9, CROOK_R, "walk");
      c.pos[0] += dx * travel;
      c.pos[2] += dz * travel;
      s.pos[0] = c.pos[0];
      s.pos[2] = c.pos[2];
      if (s.t >= s.dur) {
        makeDizzy(w, c);
        s.units = [];
        turnInto(s, "fade", .22);
      }
      return;
    }
    bend(w, s, 1.25, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const step = Math.min(SPEED * STEP, s.far - s.gone);
    const moved = cast(w.ground, x, z, dx, dz, step, .43, "ball");
    s.pos[0] += dx * moved;
    s.pos[2] += dz * moved;
    s.gone += moved;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (reach(w, s, c, dx, dz)) {
        makeStuck(w, c, 1.2 / tough(w));
        s.units = [c.id];
        landed(w, s);
        turnInto(s, "gulp", .34);
      } else turnInto(s, "fade", .22);
      return;
    }
    if (moved < step - 1e-7 || s.gone >= s.far - 1e-7) turnInto(s, "fade", .22);
  },
};
