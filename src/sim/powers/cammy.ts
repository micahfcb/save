import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { flatDist, isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 10.9, LANE = 7.9, BURST = 2.18, FINISH = .32, CATCH = 3;
export const cammy: Power = {
  again: 2.9, tied: true, reach: { range: LANE, speed: SPEED, ground: true, lids: false }, over: true,
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    const d = goal ? flatDist(u.pos, goal.pos) : 0;
    const cloaked = clamp((d - .92) / SPEED, .24, .67);
    busy(u, cloaked + .08);
    // The common attack planner skips protected actors for the duration of the cloak.
    u.mind.safe = Math.max(u.mind.safe, cloaked + .12);
    shoot(w, use, "cloak", u.pos, u.heading, BURST, cloaked, Math.max(0, d - .82), goal?.id);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "ambush") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const goal = w.byId.get(s.goal), close = goal && isAwake(goal) && flatDist(u.pos, goal.pos) < 1.0;
    if (goal && !close && isAwake(goal)) u.heading = turnTo(u.heading, headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]), 3.8 * STEP);
    const dx = dirX(u.heading), dz = dirZ(u.heading);
    const want = close ? 0 : Math.min(Math.max(0, s.far - s.gone), SPEED * STEP);
    const advance = cast(w.ground, u.pos[0], u.pos[2], dx, dz, want, HERO.r, "walk");
    s.heading = u.heading;
    s.gone += advance;
    u.pos[0] += dx * advance;
    u.pos[2] += dz * advance;
    u.mind.vx = u.mind.vz = 0;
    s.pos[0] = u.pos[0];
    s.pos[2] = u.pos[2];
    if (s.t < s.dur && (want === 0 || advance > want - .02)) return;

    turnInto(s, "ambush", FINISH);
    const nearby = units(w).filter(c => isAwake(c) && flatDist(s.pos, c.pos) <= BURST).sort((a, b) => flatDist(s.pos, a.pos) - flatDist(s.pos, b.pos));
    for (const c of nearby) {
      if (s.use.hits >= CATCH) break;
      const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z);
      if (d > .03 && cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, .38, "ball") < d - .03) continue;
      reach(w, s, c, dx, dz, true);
    }
    if (s.use.hits) landed(w, s);
  },
};
