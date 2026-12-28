/** A wide flashlight cone freezes the crooks it can actually see. */
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { isAwake, units } from "../world.ts";
import { busy, landed, shoot, turnInto, type Power } from "./shared.ts";

const FAR = 9.35, MOST = 3, SHINE = 0.59, FADE = 0.27;

export const sneaky: Power = {
  again: 2.42, over: true, reach: { range: FAR - 0.35, speed: 25, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, 0.31);
    const s = shoot(w, use, "shine", [u.pos[0], 1.04, u.pos[2]], u.heading, 0.57, SHINE, FAR, goal?.id);
    s.units = [];
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    const targets = s.units!;
    for (const c of units(w)) {
      if (targets.length >= MOST) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z);
      const along = x * dx + z * dz, side = Math.abs(x * dz - z * dx);
      if (along < 0.05 || d > FAR || side > 0.58 + 0.35 * along) continue;
      if (cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, 0.28, "ball") < d - 0.07) continue;
      makeStuck(w, c, 0.87);
      s.met.add(c.id);
      targets.push(c.id);
      s.use.hits++;
      landed(w, s);
    }
    if (s.t < s.dur) return;
    for (const id of targets) {
      const c = w.byId.get(id);
      if (c?.act === "stuck") makeDizzy(w, c);
    }
    turnInto(s, "fade", FADE);
  },
};
