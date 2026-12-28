import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * `wall` 0.35: a wall of blocks shoots up `at` m before him, `pos` its foot, `heading` where it falls. `fall` 0.3: it tips over; the hit is at its end, on up to `many` who stand there. `lie` 0.5.
 * It comes from above, so a lid is no help.
 */
export const WALL = { at: 1.1, long: 4.2, half: 1.9, many: 4, far: 5 };
const RISE = 0.35, FALL = 0.3, LIE = 0.5;

export const tower: Power = {
  again: 2.8, over: true, reach: { range: WALL.far, speed: 14, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, WALL.far / (RISE + FALL));
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, RISE);
    shoot(w, use, "wall", [u.pos[0] + dirX(u.heading) * WALL.at, 0, u.pos[2] + dirZ(u.heading) * WALL.at], u.heading, WALL.half, RISE, WALL.long, goal?.id);
  },
  step(w, s) {
    if (s.t < s.dur) return;
    if (s.act === "lie") {
      s.act = "";
      return;
    }
    if (s.act === "wall") {
      turnInto(s, "fall", FALL);
      return;
    }
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    const caught = units(w).filter((c) => {
      const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], along = x * dx + z * dz;
      return isAwake(c) && along > -0.4 && along < WALL.long + 0.3 && Math.abs(x * dz - z * dx) < WALL.half + 0.3;
    }).sort((p, q) => hyp(p.pos[0] - s.pos[0], p.pos[2] - s.pos[2]) - hyp(q.pos[0] - s.pos[0], q.pos[2] - s.pos[2])).slice(0, WALL.many);
    for (const c of caught) reach(w, s, c, dx, dz, true);
    if (caught.length) landed(w, s);
    turnInto(s, "lie", LIE);
  },
};
