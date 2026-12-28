import { STEP } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf } from "../math.ts";
import { HERO } from "../tuning.ts";
import { flatDist, isAwake, units, type Body } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * A pirouette and a ring of sparkle. `twirl`: she glides toward the one she means, turning on her toes, until he is near enough. Then `ring` 0.55: it grows from `FROM` to `WIDE` around her,
 * and whoever it reaches has to dance until he is dizzy, up to `MOST` of them, with a lid too. `r` is how wide it is now.
 */
const SPEED = 9.5;
const NEAR = 3;
const LONGEST = 0.75;
const RING = 0.55;
const FROM = 0.6;
const WIDE = 6;
const MOST = 3;

export const glitz: Power = {
  again: 3, tied: true, over: true, reach: { range: 9, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, LONGEST + RING);
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    shoot(w, use, "twirl", [u.pos[0], 0, u.pos[2]], u.heading, FROM, LONGEST, 0, goal?.id ?? 0);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "twirl") {
      const c = w.byId.get(s.goal) as Body | undefined;
      const there = !c || !isAwake(c) || flatDist(c.pos, u.pos) < NEAR;
      if (!there) {
        s.heading = headingOf(c.pos[0] - u.pos[0], c.pos[2] - u.pos[2]);
        u.pos[0] += dirX(s.heading) * SPEED * STEP;
        u.pos[2] += dirZ(s.heading) * SPEED * STEP;
        pushOut(w.ground, u.pos, HERO.r);
        u.heading = s.heading;
      }
      u.mind.vx = u.mind.vz = 0;
      s.pos[0] = u.pos[0];
      s.pos[2] = u.pos[2];
      if ((there && s.t > 0.18) || s.t >= s.dur) {
        turnInto(s, "ring", RING);
        u.dur = u.t + 0.3;
      }
      return;
    }
    s.r = FROM + (WIDE - FROM) * clamp(s.t / s.dur, 0, 1);
    // The nearest ones first.
    const list = (units(w) as Body[]).filter((c) => isAwake(c) && !s.met.has(c.id) && flatDist(c.pos, s.pos) < s.r).sort((a, b) => flatDist(a.pos, s.pos) - flatDist(b.pos, s.pos));
    for (const c of list) if (s.use.hits < MOST && reach(w, s, c, 0, 0, true)) landed(w, s);
    if (s.t >= s.dur) s.act = "";
  },
};
