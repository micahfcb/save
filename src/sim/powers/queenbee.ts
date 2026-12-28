/** A drop of honey spreads on the floor and leaves crooks dizzy when they step in. */
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const FAR = 8.8, RADIUS = 2.3, DRIP = 0.3, PUDDLE = 0.85, FADE = 0.26, MOST = 3;
const FLOOR = 0.045;

function wet(w: World, s: Shot): void {
  if (s.use.hits >= MOST) return;
  for (const c of units(w)) {
    if (!isAwake(c) || s.met.has(c.id)) continue;
    const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z);
    if (d > s.r) continue;
    if (d > 0.05 && cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, 0.23, "ball") < d - 0.08) continue;
    reach(w, s, c, 0, 0, true);
    landed(w, s);
    if (s.use.hits >= MOST) break;
  }
}

export const queenbee: Power = {
  again: 2.8, over: true, reach: { range: 8.2, speed: 19, ground: true, lids: false },
  start(w, u, use, goal) {
    let far = 6.8;
    if (goal) {
      const [x, z] = ahead(u, goal, 19);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
      far = Math.min(FAR, hyp(x - u.pos[0], z - u.pos[2]));
    }
    far = cast(w.ground, u.pos[0], u.pos[2], dirX(u.heading), dirZ(u.heading), far, 0.45, "ball");
    busy(u, 0.28);
    shoot(w, use, "drip", [u.pos[0], 0.42, u.pos[2]], u.heading, RADIUS, DRIP, far, goal?.id);
  },
  step(w, s) {
    if (s.act === "drip") {
      const k = clamp(s.t / s.dur, 0, 1), now = s.far * k;
      s.pos[0] += dirX(s.heading) * (now - s.gone);
      s.pos[1] = FLOOR + 0.38 * (1 - k) + 0.95 * Math.sin(Math.PI * k);
      s.pos[2] += dirZ(s.heading) * (now - s.gone);
      s.gone = now;
      if (s.t >= s.dur) {
        s.pos[1] = FLOOR;
        turnInto(s, "puddle", PUDDLE);
        wet(w, s);
      }
    } else if (s.act === "puddle") {
      wet(w, s);
      if (s.t >= s.dur) turnInto(s, "fade", FADE);
    } else if (s.t >= s.dur) s.act = "";
  },
};
