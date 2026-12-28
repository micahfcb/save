import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { at, flatDist, isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SEED = { speed: 17, far: 7.8, r: 2.25, grow: 0.63, fade: 0.24 };

function sprout(w: World, s: Shot): void {
  const close = units(w).filter((u) => isAwake(u) && flatDist(u.pos, s.pos) < s.r)
    .sort((a, b) => flatDist(a.pos, s.pos) - flatDist(b.pos, s.pos)).slice(0, 3);
  s.units = close.map((u) => u.id);
  for (const u of close) reach(w, s, u, 0, 0, true);
  if (close.length) landed(w, s);
}

/** The wind carries a seed. Sprouts pop up under the crooks nearest its landing spot. */
export const weed: Power = {
  again: 2.8, over: true, reach: { range: SEED.far, speed: SEED.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    const [x, z] = goal ? ahead(u, goal, SEED.speed) : [u.pos[0] + dirX(u.heading) * 3, u.pos[2] + dirZ(u.heading) * 3];
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const dx = dirX(u.heading), dz = dirZ(u.heading);
    const dist = Math.min(SEED.far, hyp(x - u.pos[0], z - u.pos[2]));
    const far = cast(w.ground, u.pos[0], u.pos[2], dx, dz, dist, 0.3, "ball");
    const dur = Math.max(0.18, far / SEED.speed);
    busy(u, 0.25);
    const shot = shoot(w, use, "seed", at(u.pos), u.heading, SEED.r, dur);
    shot.vel[0] = dx * far / dur;
    shot.vel[2] = dz * far / dur;
  },
  step(w, s) {
    if (s.act === "seed") {
      const dt = Math.min(STEP, Math.max(0, s.dur - s.t + STEP)), k = Math.min(1, s.t / s.dur);
      s.pos[0] += s.vel[0] * dt;
      s.pos[1] = (1 - k) * 0.78 + Math.sin(Math.PI * k) * 1.35;
      s.pos[2] += s.vel[2] * dt;
      if (s.t < s.dur) return;
      turnInto(s, "grow", SEED.grow);
      sprout(w, s);
    } else if (s.act === "grow") {
      const y = 0.63 * Math.sin(Math.PI * Math.min(1, s.t / s.dur));
      for (const id of s.units ?? []) {
        const u = w.byId.get(id);
        if (u?.act === "dizzy") u.pos[1] = y;
      }
      if (s.t >= s.dur) turnInto(s, "fade", SEED.fade);
    } else if (s.act === "fade" && s.t >= s.dur) s.act = "";
  },
};
