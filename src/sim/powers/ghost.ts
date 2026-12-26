import { STEP } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { HERO } from "../tuning.ts";
import { busy, shoot, splash, turnInto, type Power } from "./shared.ts";

/**
 * Boo! `dash` (distance / 22 s, at least 0.08): he flies through walls and lids to the nearest one. `boo` 0.45: everybody within r (2.8) is dizzy at its start.
 * `pos` is he himself, and nothing can hit him meanwhile.
 */
const SPEED = 22;
const BOO = 0.45;
const R = 2.8;
const STOP = 1;

export const ghost: Power = {
  again: 3, tied: true, reach: { range: 8, speed: SPEED, ground: false, lids: false },
  start(w, u, use, goal) {
    const d = goal ? hyp(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]) : 0;
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    const far = Math.max(0, d - STOP);
    const dur = Math.max(0.08, far / SPEED);
    busy(u, dur + BOO);
    u.mind.safe = Math.max(u.mind.safe, dur + BOO);
    const s = shoot(w, use, "dash", u.pos, u.heading, R, dur, far);
    s.vel[0] = dirX(u.heading) * (far / dur);
    s.vel[2] = dirZ(u.heading) * (far / dur);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "boo") {
      s.pos[0] = u.pos[0];
      s.pos[2] = u.pos[2];
      if (s.t >= s.dur) s.act = "";
      return;
    }
    s.pos[0] += s.vel[0] * STEP;
    s.pos[2] += s.vel[2] * STEP;
    if (s.t >= s.dur) {
      pushOut(w.ground, s.pos, HERO.r);
      turnInto(s, "boo", BOO);
      u.mind.vx = u.mind.vz = 0;
    }
    u.pos[0] = s.pos[0];
    u.pos[2] = s.pos[2];
    if (s.act === "boo") splash(w, s);
  },
};
