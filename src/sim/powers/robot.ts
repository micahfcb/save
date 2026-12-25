import { STEP } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { ahead, busy, shoot, splash, turnInto, type Power } from "./shared.ts";

/** A soft lump in a high arc, over walls and lids. `lob` 0.55 s, up to 9 m. `splash` 0.6 s: everybody within r (2.6) is dizzy at its start. */
const FLIGHT = 0.55;
const FAR = 9;
const UP = 9;
const FROM = 1.4;
const G = 2 * (UP + FROM / FLIGHT) / FLIGHT;

export const robot: Power = {
  again: 2.4, reach: { range: FAR, speed: 14, ground: false, lids: false },
  start(w, u, use, goal) {
    let x = u.pos[0] + dirX(u.heading) * 6;
    let z = u.pos[2] + dirZ(u.heading) * 6;
    if (goal) [x, z] = ahead(u, goal, hyp(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]) / FLIGHT);
    if (goal) u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const land: [number, number, number] = [x, 0, z];
    pushOut(w.ground, land, 0.3);
    busy(u, 0.35);
    const s = shoot(w, use, "lob", [u.pos[0], FROM, u.pos[2]], u.heading, 2.6, FLIGHT);
    s.vel[0] = (land[0] - u.pos[0]) / FLIGHT;
    s.vel[1] = UP;
    s.vel[2] = (land[2] - u.pos[2]) / FLIGHT;
  },
  step(w, s) {
    if (s.act === "splash") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    s.pos[0] += s.vel[0] * STEP;
    s.pos[1] = Math.max(0, FROM + UP * s.t - (G * s.t * s.t) / 2);
    s.pos[2] += s.vel[2] * STEP;
    s.vel[1] = UP - G * s.t;
    if (s.t < s.dur) return;
    s.pos[1] = 0;
    turnInto(s, "splash", 0.6);
    splash(w, s);
  },
};
