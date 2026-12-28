import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SHADOW = { range: 7.7, speed: 17, radius: 2.55, loom: 0.64, fade: 0.22, count: 3 };

function frighten(w: World, s: Shot): void {
  const closest = units(w).filter(c => isAwake(c) && flatDist(c.pos, s.pos) < s.r)
    .sort((a, b) => flatDist(a.pos, s.pos) - flatDist(b.pos, s.pos)).slice(0, SHADOW.count);
  s.units = closest.map(c => c.id);
  if (!closest.length) return;
  for (const c of closest) reach(w, s, c, 0, 0, true);
  const dx = dirX(s.heading), dz = dirZ(s.heading);
  const move = cast(w.ground, s.pos[0], s.pos[2], dx, dz, 0.72, CROOK_R, "walk");
  s.pos[0] += dx * move;
  s.pos[2] += dz * move;
  landed(w, s);
}

function gather(w: World, s: Shot): void {
  const dx = dirX(s.heading), dz = dirZ(s.heading), ids = s.units ?? [];
  for (const [i, id] of ids.entries()) {
    const c = w.byId.get(id);
    if (c?.act !== "dizzy") continue;
    const side = (i - (ids.length - 1) / 2) * 0.62;
    const x = s.pos[0] - dz * side - c.pos[0], z = s.pos[2] + dx * side - c.pos[2], d = hyp(x, z);
    if (d < 0.035) continue;
    const move = cast(w.ground, c.pos[0], c.pos[2], x / d, z / d, Math.min(d, 7.2 * STEP), CROOK_R, "walk");
    c.pos[0] += x / d * move;
    c.pos[2] += z / d * move;
  }
}

/** The giant shadow frightens nearby crooks into one compact heap, including shielded ones. */
export const wolfie: Power = {
  again: 2.85, over: true, reach: { range: SHADOW.range, speed: SHADOW.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    const [x, z] = goal ? ahead(u, goal, SHADOW.speed) : [u.pos[0] + dirX(u.heading) * 3, u.pos[2] + dirZ(u.heading) * 3];
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const dx = dirX(u.heading), dz = dirZ(u.heading);
    const d = Math.min(SHADOW.range, hyp(x - u.pos[0], z - u.pos[2]));
    const far = cast(w.ground, u.pos[0], u.pos[2], dx, dz, d, 0.35, "ball");
    const dur = Math.max(0.22, far / SHADOW.speed);
    busy(u, 0.28);
    const s = shoot(w, use, "rise", [u.pos[0], 0, u.pos[2]], u.heading, SHADOW.radius, dur);
    s.vel[0] = dx * far / dur;
    s.vel[2] = dz * far / dur;
  },
  step(w, s) {
    if (s.act === "rise") {
      const dt = Math.min(STEP, Math.max(0, s.dur - s.t + STEP));
      s.pos[0] += s.vel[0] * dt;
      s.pos[2] += s.vel[2] * dt;
      if (s.t >= s.dur) {
        turnInto(s, "loom", SHADOW.loom);
        frighten(w, s);
      }
    } else if (s.act === "loom") {
      gather(w, s);
      if (s.t >= s.dur) turnInto(s, "fade", SHADOW.fade);
    } else if (s.t >= s.dur) s.act = "";
  },
};
