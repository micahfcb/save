import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck, tough } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/** The chocolate crest broadens and carries the crooks along with it. */
const SPEED = 15.8, FAR = 10.7, MAX = 4;

export const fondue: Power = {
  again: 3.3, reach: { range: 10.5, speed: SPEED, ground: true, lids: true },
  holds: true,
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, .34);
    const s = shoot(w, use, "wave", [u.pos[0], .10, u.pos[2]], u.heading, .76, FAR / SPEED, FAR);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
    s.units = [];
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    if (s.act === "sweep") {
      if (s.t < s.dur) return;
      for (const id of s.units!) {
        const c = w.byId.get(id);
        if (c?.act === "stuck") makeDizzy(w, c);
      }
      s.units = [];
      turnInto(s, "fade", .30);
      return;
    }
    const x = s.pos[0], z = s.pos[2], step = Math.min(SPEED * STEP, s.far - s.gone);
    const moved = cast(w.ground, x, z, dx, dz, step, .39, "ball");
    s.pos[0] += dx * moved;
    s.pos[2] += dz * moved;
    s.gone += moved;
    s.r = Math.min(2.25, .76 + s.gone * .17);
    for (const id of s.units!) {
      const c = w.byId.get(id);
      if (c?.act !== "stuck") continue;
      const travel = cast(w.ground, c.pos[0], c.pos[2], dx, dz, moved * .65, CROOK_R, "walk");
      c.pos[0] += dx * travel;
      c.pos[2] += dz * travel;
    }
    for (const c of units(w)) {
      if (s.units!.length >= MAX) break;
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      const xTo = c.pos[0] - x, zTo = c.pos[2] - z, distance = hyp(xTo, zTo);
      if (distance > .1 && cast(w.ground, x, z, xTo / distance, zTo / distance, distance, .16, "ball") < distance - .04) continue;
      if (!reach(w, s, c, dx, dz)) continue;
      makeStuck(w, c, 1.4 / tough(w));
      s.units!.push(c.id);
      landed(w, s);
    }
    if (moved < step - 1e-7 || s.gone >= s.far - 1e-7) turnInto(s, "sweep", .29);
  },
};
