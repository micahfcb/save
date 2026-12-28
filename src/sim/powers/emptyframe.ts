/** The hero paints a door ahead of a moving crook. Contact with the open threshold leaves him dizzy. */
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const RANGE = 9.0, PAINT = .26, OPEN = .83, MAX = 3;

export const emptyframe: Power = {
  again: 3.2, reach: { range: RANGE, speed: 22, ground: true, lids: true },
  start(w, u, use, goal) {
    // A raised lid may be the aim without a marked target. Draw at the closest
    // crook on that aim line so its contact with the threshold still clangs.
    let target = goal;
    if (!target) {
      let near = RANGE;
      const dx = dirX(u.heading), dz = dirZ(u.heading);
      for (const c of units(w)) {
        if (!isAwake(c)) continue;
        const x = c.pos[0] - u.pos[0], z = c.pos[2] - u.pos[2], ahead = x * dx + z * dz;
        if (ahead <= 0 || ahead >= near || Math.abs(x * dz - z * dx) > .92) continue;
        target = c;
        near = ahead;
      }
    }
    const predicted = target ? [target.pos[0] + target.vel[0] * PAINT, target.pos[2] + target.vel[2] * PAINT] : null;
    const h = predicted ? headingOf(predicted[0] - u.pos[0], predicted[1] - u.pos[2]) : u.heading;
    const dx = dirX(h), dz = dirZ(h);
    const range = predicted ? Math.min(RANGE, hyp(predicted[0] - u.pos[0], predicted[1] - u.pos[2])) : 2.6;
    const go = cast(w.ground, u.pos[0], u.pos[2], dx, dz, range, .44, "ball");
    busy(u, .28);
    u.heading = h;
    shoot(w, use, "door", [u.pos[0] + dx * go, .04, u.pos[2] + dz * go], h, 1.0, PAINT);
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "door") {
      if (s.t < s.dur) return;
      turnInto(s, "open", OPEN);
    }
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    for (const u of units(w)) {
      if (!isAwake(u) || s.met.has(u.id)) continue;
      const x = u.pos[0] - s.pos[0], z = u.pos[2] - s.pos[2];
      if (Math.abs(x * dx + z * dz) > .58 + CROOK_R || Math.abs(x * dz - z * dx) > s.r + CROOK_R) continue;
      if (!reach(w, s, u, dx, dz)) return turnInto(s, "fade", .25);
      landed(w, s);
      if (s.use.hits >= MAX) return turnInto(s, "fade", .25);
    }
    if (s.t >= s.dur) turnInto(s, "fade", .25);
  },
};
