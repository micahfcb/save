import { STEP } from "../../contract.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { isAwake, units, type Body, type World } from "../world.ts";
import { busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * His mirror twin steps out of a hand mirror and runs from one bad guy to the next, up to four. `twin` (distance / 15 s): it runs to `units[0]`. `paw` 0.16: it taps him, and he is dizzy at its start.
 * `poof` 0.35: it goes to glitter. One "hit" for each.
 */
export const TWIN = { speed: 15, many: 4, next: 5.5, paw: 0.16, poof: 0.35, longest: 0.7 };

function nextOne(w: World, s: Shot, near: number): Body | undefined {
  let best: Body | undefined;
  let far = near;
  for (const c of units(w)) {
    if (!isAwake(c) || s.met.has(c.id)) continue;
    const dx = c.pos[0] - s.pos[0];
    const dz = c.pos[2] - s.pos[2];
    const d = hyp(dx, dz);
    if (d >= far || (d > 0.6 && cast(w.ground, s.pos[0], s.pos[2], dx / d, dz / d, d, 0.3, "ball") < d - 0.5)) continue;
    far = d;
    best = c;
  }
  return best;
}
function runTo(s: Shot, c: Body): void {
  const d = hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]);
  s.goal = c.id;
  s.units = [c.id];
  turnInto(s, "twin", Math.min(TWIN.longest, Math.max(0.1, d / TWIN.speed)));
}
export const copycat: Power = {
  again: 3.4, over: true, reach: { range: 8, speed: TWIN.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, 0.35);
    const s = shoot(w, use, "twin", [u.pos[0], 0, u.pos[2]], u.heading, 0.6, 0.35);
    if (goal) runTo(s, goal);
  },
  step(w, s) {
    if (s.act === "poof") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "paw") {
      if (s.t < s.dur) return;
      const c = s.use.hits < TWIN.many ? nextOne(w, s, TWIN.next) : undefined;
      if (c) runTo(s, c);
      else turnInto(s, "poof", TWIN.poof);
      return;
    }
    const c = w.byId.get(s.goal);
    const left = Math.max(STEP, s.dur - s.t + STEP);
    // With nobody there it runs straight ahead.
    const x = c ? c.pos[0] : s.pos[0] + dirX(s.heading) * TWIN.speed * left;
    const z = c ? c.pos[2] : s.pos[2] + dirZ(s.heading) * TWIN.speed * left;
    const d = hyp(x - s.pos[0], z - s.pos[2]);
    if (d > 0.05) s.heading = headingOf(x - s.pos[0], z - s.pos[2]);
    const go = Math.max(0, d - (c ? 0.7 : 0)) * Math.min(1, STEP / left);
    s.vel[0] = (dirX(s.heading) * go) / STEP;
    s.vel[2] = (dirZ(s.heading) * go) / STEP;
    s.pos[0] += dirX(s.heading) * go;
    s.pos[2] += dirZ(s.heading) * go;
    pushOut(w.ground, s.pos, 0.4);
    if (s.t < s.dur) return;
    if (c && isAwake(c) && reach(w, s, c, 0, 0, true)) {
      landed(w, s);
      turnInto(s, "paw", TWIN.paw);
    } else turnInto(s, "poof", TWIN.poof);
  },
};
