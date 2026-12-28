import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { flatDist, isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/** A stroke travels to the target. Its ring cinches up to three crooks so the team can lift them. */
export const INK = { far: 8.6, speed: 17, radius: 2.65, many: 3 };

function snare(w: World, s: Shot): void {
  const candidates = units(w).filter((u) => isAwake(u) && flatDist(u.pos, s.pos) <= s.r).sort((a, b) => flatDist(a.pos, s.pos) - flatDist(b.pos, s.pos));
  const caught = candidates.slice(0, INK.many);
  for (const u of caught) reach(w, s, u, 0, 0, true);
  s.units = caught.map((u) => u.id);
  turnInto(s, "ring", 0.85);
  if (s.use.hits) landed(w, s);
}

export const inky: Power = {
  again: 2.7,
  over: true,
  reach: { range: INK.far, speed: INK.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    let far = 5;
    if (goal) {
      const [x, z] = ahead(u, goal, INK.speed), dx = x - u.pos[0], dz = z - u.pos[2];
      far = Math.min(INK.far, Math.max(0.45, hyp(dx, dz)));
      u.heading = headingOf(dx, dz);
    }
    busy(u, 0.3);
    const s = shoot(w, use, "throw", [u.pos[0], 0, u.pos[2]], u.heading, INK.radius, far / INK.speed, far);
    s.vel[0] = dirX(u.heading) * INK.speed;
    s.vel[2] = dirZ(u.heading) * INK.speed;
  },
  step(w, s) {
    if (s.act === "ring") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const dx = dirX(s.heading), dz = dirZ(s.heading), left = Math.min(INK.speed * STEP, s.far - s.gone);
    const travel = cast(w.ground, s.pos[0], s.pos[2], dx, dz, left, 0.28, "ball");
    s.pos[0] += dx * travel;
    s.pos[2] += dz * travel;
    s.gone += travel;
    if (travel < left - 1e-6 || s.gone >= s.far - 1e-6) snare(w, s);
  },
};
