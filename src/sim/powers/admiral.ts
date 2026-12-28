/** A fleet of soft ducklings splashes through separate lanes and trips crooks it reaches. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, bend, busy, inReach, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 12.0, RANGE = 9.65, FAR = 10.35;
const wake = (s: Shot) => turnInto(s, "fade", .22);

export const admiral: Power = {
  again: 3.7, reach: { range: RANGE, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    const targets = inReach(w, u, admiral, goal).slice(0, 7);
    const spread = Math.max(3, targets.length);
    busy(u, .31);
    for (let i = 0; i < spread; i++) {
      const target = targets[i];
      const fallback = u.heading + (i - (spread - 1) * .5) * .20;
      const [x, z] = target ? ahead(u, target, SPEED) : [u.pos[0] + dirX(fallback) * 3, u.pos[2] + dirZ(fallback) * 3];
      const heading = headingOf(x - u.pos[0], z - u.pos[2]);
      const offset = (i - (spread - 1) * .5) * .13;
      const s = shoot(w, use, "wake", [u.pos[0] + dirX(u.heading + Math.PI * .5) * offset, .11,
        u.pos[2] + dirZ(u.heading + Math.PI * .5) * offset], heading, .55, 1.05, FAR, target?.id);
      s.vel[0] = dirX(heading) * SPEED;
      s.vel[2] = dirZ(heading) * SPEED;
    }
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    bend(w, s, 6.2, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const hop = cast(w.ground, x, z, dx, dz, SPEED * STEP, .34, "ball");
    s.pos[0] += dx * hop;
    s.pos[1] = .12 + .053 * Math.sin(s.t * 18 + s.id);
    s.pos[2] += dz * hop;
    s.gone += hop;
    const target = w.byId.get(s.goal);
    const candidates = target && isAwake(target) ? [target] : units(w);
    for (const c of candidates) {
      if (!isAwake(c) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      if (reach(w, s, c, dx, dz)) landed(w, s);
      wake(s);
      return;
    }
    if (hop < SPEED * STEP - .001 || s.gone >= s.far || s.t >= s.dur) wake(s);
  },
};
