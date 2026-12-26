import { STEP } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type Body } from "../world.ts";
import { ahead, busy, inReach, shoot, splash as wet, turnInto, type Power } from "./shared.ts";

/**
 * Water balloons. `toss` 0.45 s: up to three fly in high arcs, each at another one, also over lids and walls. `burst` 0.5: whoever stands within `r` slips and is dizzy.
 * They follow the one they are meant for, so they do not fall behind him. With one crook there is one balloon.
 */
export const BALLOONS = { far: 8, r: 1.75, many: 3, high: 4.6, from: 1.6, /** Two of them never fall so near to each other. */ apart: 2.2 };
const TOSS = 0.45;
const BURST = 0.5;

export const splash: Power = {
  again: 3, over: true, reach: { range: BALLOONS.far, speed: BALLOONS.far / TOSS, ground: false, lids: false },
  start(w, u, use, goal) {
    busy(u, 0.4);
    const marks: Body[] = [];
    for (const c of [...(goal ? [goal] : []), ...inReach(w, u, splash, goal)]) if (marks.length < BALLOONS.many && marks.every((m) => hyp(m.pos[0] - c.pos[0], m.pos[2] - c.pos[2]) > BALLOONS.apart)) marks.push(c);
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    for (const c of marks.length ? marks : [undefined]) {
      const [x, z] = c ? ahead(u, c, hyp(c.pos[0] - u.pos[0], c.pos[2] - u.pos[2]) / TOSS) : [u.pos[0] + Math.sin(u.heading) * 4, u.pos[2] - Math.cos(u.heading) * 4];
      const s = shoot(w, use, "toss", [u.pos[0], BALLOONS.from, u.pos[2]], headingOf(x - u.pos[0], z - u.pos[2]), BALLOONS.r, TOSS, 0, c?.id ?? 0);
      s.vel[0] = (x - u.pos[0]) / TOSS;
      s.vel[2] = (z - u.pos[2]) / TOSS;
    }
  },
  step(w, s) {
    if (s.act === "burst") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const k = Math.min(1, s.t / s.dur);
    const left = Math.max(STEP, s.dur - s.t);
    const c = w.byId.get(s.goal);
    // In the last half it still bends toward him.
    if (c && isAwake(c)) {
      const vx = (c.pos[0] - s.pos[0]) / left;
      const vz = (c.pos[2] - s.pos[2]) / left;
      if (hyp(vx, vz) < 40) {
        s.vel[0] += (vx - s.vel[0]) * 0.25;
        s.vel[2] += (vz - s.vel[2]) * 0.25;
      }
    }
    s.pos[0] += s.vel[0] * STEP;
    s.pos[2] += s.vel[2] * STEP;
    s.pos[1] = BALLOONS.from * (1 - k) + BALLOONS.high * k * (1 - k);
    if (s.t < s.dur) return;
    s.pos[1] = 0;
    turnInto(s, "burst", BURST);
    for (const u of units(w)) if (isAwake(u) && hyp(u.pos[0] - s.pos[0], u.pos[2] - s.pos[2]) < s.r) pushOut(w.ground, u.pos, CROOK_R);
    wet(w, s);
  },
};
