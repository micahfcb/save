import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const BUMP = { range: 7.7, speed: 16.5, r: 2.48, dur: 0.52, fade: 0.24, many: 3 };

function bounce(w: World, s: Shot): void {
  const close = units(w).filter(c => isAwake(c) && flatDist(c.pos, s.pos) < s.r)
    .sort((a, b) => flatDist(a.pos, s.pos) - flatDist(b.pos, s.pos)).slice(0, BUMP.many);
  s.units = close.map(c => c.id);
  for (const c of close) reach(w, s, c, 0, 0, true);
  if (close.length) landed(w, s);
}

function scatter(w: World, s: Shot): void {
  const k = Math.min(1, s.t / s.dur);
  for (const [i, id] of (s.units ?? []).entries()) {
    const c = w.byId.get(id);
    if (c?.act !== "dizzy") continue;
    let dx = c.pos[0] - s.pos[0], dz = c.pos[2] - s.pos[2];
    if (hyp(dx, dz) < 0.16) {
      const around = s.heading + (i - 1) * 1.8;
      dx = dirX(around);
      dz = dirZ(around);
    }
    const d = hyp(dx, dz) || 1, distance = cast(w.ground, c.pos[0], c.pos[2], dx / d, dz / d, STEP * 4.4 * (1 - k), CROOK_R, "walk");
    c.pos[0] += dx / d * distance;
    c.pos[1] = Math.sin(Math.PI * k) * 0.86;
    c.pos[2] += dz / d * distance;
  }
}

/** Three pop bumpers take root and bounce the nearest crooks sideways. */
export const tilt: Power = {
  again: 2.72, over: true, reach: { range: BUMP.range, speed: BUMP.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    const [x, z] = goal ? ahead(u, goal, BUMP.speed) : [u.pos[0] + dirX(u.heading) * 3, u.pos[2] + dirZ(u.heading) * 3];
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const dx = dirX(u.heading), dz = dirZ(u.heading), d = Math.min(BUMP.range, hyp(x - u.pos[0], z - u.pos[2]));
    const reached = cast(w.ground, u.pos[0], u.pos[2], dx, dz, d, 0.33, "ball");
    const dur = Math.max(0.22, reached / BUMP.speed);
    busy(u, 0.29);
    const s = shoot(w, use, "set", [u.pos[0], 0, u.pos[2]], u.heading, BUMP.r, dur);
    s.vel[0] = dx * reached / dur;
    s.vel[2] = dz * reached / dur;
  },
  step(w, s) {
    if (s.act === "set") {
      const dt = Math.min(STEP, Math.max(0, s.dur - s.t + STEP));
      s.pos[0] += s.vel[0] * dt;
      s.pos[2] += s.vel[2] * dt;
      if (s.t >= s.dur) {
        turnInto(s, "bump", BUMP.dur);
        bounce(w, s);
      }
    } else if (s.act === "bump") {
      scatter(w, s);
      if (s.t >= s.dur) turnInto(s, "fade", BUMP.fade);
    } else if (s.t >= s.dur) s.act = "";
  },
};
