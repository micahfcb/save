import { domSweep } from "../bosses/dom.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf } from "../math.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const RANGE = 10.0, SPACING = 1.25, FIRST = .42, COUNT = 8, SPEED = 13, HIT_CAP = 4;
// In the hero's quick chain, each tile starts when the preceding tile reaches its foot.
const FALL = .24;
const NEXT = Math.asin((SPACING - .185) / 1.85) / (Math.PI * .5) * FALL;

export const dom: Power = {
  again: 2.75, reach: { range: RANGE, speed: SPEED, ground: true, lids: true }, over: true,
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    const dx = dirX(u.heading), dz = dirZ(u.heading), [x, , z] = u.pos;
    const far = cast(w.ground, x, z, dx, dz, RANGE, .42, "ball");
    const met = new Set<number>();
    busy(u, .26);
    for (let i = 0; i < COUNT; i++) {
      const at = FIRST + SPACING * i;
      if (at > far - .1) break;
      const s = shoot(w, use, "up", [x + dx * at, 0, z + dz * at], u.heading, .66, FALL, far - at, goal?.id);
      s.met = met;
      s.t = -i * NEXT;
    }
  },
  step(w, s) {
    if (s.act === "up" && s.t >= 0) turnInto(s, "fall", FALL);
    if (s.act === "fall") {
      const dx = dirX(s.heading), dz = dirZ(s.heading);
      const progress = clamp(s.t / s.dur, 0, 1);
      const sweep = Math.min(s.far, domSweep(progress ** (1 / 1.25), 1));
      const old = s.use.hits;
      for (const u of units(w)) {
        if (s.use.hits >= HIT_CAP || !isAwake(u) || s.met.has(u.id)) continue;
        const x = u.pos[0] - s.pos[0], z = u.pos[2] - s.pos[2], forward = x * dx + z * dz;
        if (forward < -.45 || forward > sweep + .27 || Math.abs(x * dz - z * dx) > s.r + .27) continue;
        if (cast(w.ground, s.pos[0], s.pos[2], dx, dz, Math.max(0, forward), .36, "ball") + .04 < forward) continue;
        reach(w, s, u, dx, dz, true);
      }
      if (s.use.hits > old) landed(w, s);
      if (s.t >= s.dur) turnInto(s, "down", .22);
    } else if (s.act === "down" && s.t >= s.dur) turnInto(s, "fade", .25);
    else if (s.act === "fade" && s.t >= s.dur) s.act = "";
  },
};
