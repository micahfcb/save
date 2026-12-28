import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck, tough } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** A short belt unrolls and then runs backwards, bringing up to three crooks with it. */
const SPEED = 17.5, RETURN = 15, FAR = 10, MAX = 3, WIDTH = 1.9;

export const bella: Power = {
  again: 3.15, reach: { range: FAR, speed: SPEED, ground: true, lids: true },
  holds: true,
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, .36);
    const s = shoot(w, use, "belt", [u.pos[0], .08, u.pos[2]], u.heading, WIDTH / 2, FAR / SPEED, FAR, goal?.id);
    s.units = [];
    s.span = s.gone;
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    if (s.act === "haul") {
      const startX = s.pos[0] - dx * s.gone, startZ = s.pos[2] - dz * s.gone;
      const travel = Math.min(s.gone, RETURN * STEP);
      s.gone -= travel;
      s.span = s.gone;
      s.pos[0] -= dx * travel;
      s.pos[2] -= dz * travel;
      s.units = s.units!.filter((id) => {
        const c = w.byId.get(id);
        if (c?.act !== "stuck") return false;
        const ahead = (c.pos[0] - startX) * dx + (c.pos[2] - startZ) * dz;
        const step = Math.min(travel, Math.max(0, ahead - .9));
        const moved = cast(w.ground, c.pos[0], c.pos[2], -dx, -dz, step, CROOK_R, "walk");
        c.pos[0] -= dx * moved;
        c.pos[2] -= dz * moved;
        if (s.gone > .001) return true;
        makeDizzy(w, c);
        return false;
      });
      if (s.gone <= .001) turnInto(s, "fade", .27);
      return;
    }
    const x = s.pos[0], z = s.pos[2], step = Math.min(SPEED * STEP, s.far - s.gone);
    const moved = cast(w.ground, x, z, dx, dz, step, .4, "ball");
    s.pos[0] += dx * moved;
    s.pos[2] += dz * moved;
    s.gone += moved;
    s.span = s.gone;
    let blocked = moved < step - 1e-7;
    for (const c of units(w)) {
      if (s.units!.length >= MAX || blocked) break;
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (!reach(w, s, c, dx, dz)) {
        blocked = true;
        break;
      }
      makeStuck(w, c, 2.1 / tough(w));
      s.units!.push(c.id);
      landed(w, s);
    }
    if (blocked || s.gone >= s.far - 1e-7) {
      turnInto(s, "haul", s.gone / RETURN);
      s.vel[0] = -dx * RETURN;
      s.vel[2] = -dz * RETURN;
    }
  },
};
