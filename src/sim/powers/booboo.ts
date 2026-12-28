import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { at, flatDist, isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

export const WRAP = { far: 6.9, speed: 16, pair: 2.35, r: 1.55, dur: 0.73 };
const FADE = 0.2, CLOSE = 0.55;

function stick(w: World, s: Shot): void {
  const nearby = units(w).filter(isAwake).sort((a, b) => flatDist(a.pos, s.pos) - flatDist(b.pos, s.pos));
  const first = nearby.find((c) => flatDist(c.pos, s.pos) <= s.r);
  if (!first) return;
  const second = nearby.find((c) => c !== first && flatDist(c.pos, first.pos) <= WRAP.pair);
  const pair = second ? [first, second] : [first];
  s.units = pair.map((c) => c.id);
  if (second) {
    s.pos[0] = (first.pos[0] + second.pos[0]) / 2;
    s.pos[2] = (first.pos[2] + second.pos[2]) / 2;
    s.heading = headingOf(second.pos[0] - first.pos[0], second.pos[2] - first.pos[2]) - Math.PI / 2;
  } else {
    s.pos[0] = first.pos[0];
    s.pos[2] = first.pos[2];
  }
  for (const c of pair) reach(w, s, c, 0, 0, true);
  landed(w, s);
}

function draw(w: World, s: Shot): void {
  if (s.units?.length !== 2) return;
  for (const [i, id] of s.units.entries()) {
    const c = w.byId.get(id);
    if (c?.act !== "dizzy") continue;
    const side = i ? CLOSE : -CLOSE;
    const x = s.pos[0] + Math.cos(s.heading) * side - c.pos[0];
    const z = s.pos[2] + Math.sin(s.heading) * side - c.pos[2];
    const d = hyp(x, z);
    if (d < 0.04) continue;
    const speed = Math.min(6 * STEP, d);
    const move = cast(w.ground, c.pos[0], c.pos[2], x / d, z / d, speed, CROOK_R, "walk");
    c.pos[0] += x / d * move;
    c.pos[2] += z / d * move;
  }
}

/** One wide plaster can stick two nearby crooks together, even if one has his lid up. */
export const booboo: Power = {
  again: 2.8, over: true, reach: { range: WRAP.far, speed: WRAP.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    const [x, z] = goal ? ahead(u, goal, WRAP.speed) : [u.pos[0] + dirX(u.heading) * 3, u.pos[2] + dirZ(u.heading) * 3];
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const dx = dirX(u.heading), dz = dirZ(u.heading);
    const d = Math.min(WRAP.far, hyp(x - u.pos[0], z - u.pos[2]));
    const far = cast(w.ground, u.pos[0], u.pos[2], dx, dz, d, 0.35, "ball");
    const duration = Math.max(0.17, far / WRAP.speed);
    busy(u, 0.26);
    const shot = shoot(w, use, "out", at(u.pos), u.heading, WRAP.r, duration, far);
    shot.vel[0] = dx * far / duration;
    shot.vel[2] = dz * far / duration;
  },
  step(w, s) {
    if (s.act === "out") {
      const dt = Math.min(STEP, Math.max(0, s.dur - s.t + STEP));
      s.pos[0] += s.vel[0] * dt;
      s.pos[2] += s.vel[2] * dt;
      s.pos[1] = Math.sin(Math.PI * Math.min(1, s.t / s.dur)) * 1.4;
      if (s.t < s.dur) return;
      s.pos[1] = 0;
      turnInto(s, "wrap", WRAP.dur);
      stick(w, s);
    } else if (s.act === "wrap") {
      draw(w, s);
      if (s.t >= s.dur) turnInto(s, "fade", FADE);
    } else if (s.t >= s.dur) s.act = "";
  },
};
