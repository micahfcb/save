import { headingOf, hyp } from "../math.ts";
import { isAwake } from "../world.ts";
import { busy, inReach, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/** Up to four gloves, each at another one within 6 m. `glove` 0.22 s, all land in the same moment. `home` 0.25. With nobody there four gloves box round him. */
const OUT = 0.22;
const HOME = 0.25;
const GLOVES = 4;

export const octopus: Power = {
  again: 2.4, reach: { range: 6, speed: 25, ground: true, lids: true },
  start(w, u, use, goal) {
    const list = inReach(w, u, octopus, goal).slice(0, GLOVES);
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, OUT + HOME);
    for (let i = 0; i < (list.length || GLOVES); i++) {
      const c = list[i];
      const h = c ? headingOf(c.pos[0] - u.pos[0], c.pos[2] - u.pos[2]) : u.heading + (i * Math.PI) / 2;
      const s = shoot(w, use, "glove", [u.pos[0], 0.9, u.pos[2]], h, 0.5, OUT, 2.5, c?.id ?? 0);
      if (c) s.units = [c.id];
    }
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "home") {
      ease(s, u.pos[0], u.pos[2]);
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const c = w.byId.get(s.goal);
    const x = c ? c.pos[0] : u.pos[0] + Math.sin(s.heading) * s.far;
    const z = c ? c.pos[2] : u.pos[2] - Math.cos(s.heading) * s.far;
    ease(s, x, z);
    if (s.t < s.dur) return;
    if (c && isAwake(c)) reach(w, s, c, c.pos[0] - u.pos[0], c.pos[2] - u.pos[2]);
    // All land together, so the last one says how many there were.
    if (s.use.hits && !w.state.powers!.some((o) => (o as Shot).use === s.use && o !== s && o.act === "glove")) landed(w, s);
    turnInto(s, "home", HOME);
  },
};
function ease(s: Shot, x: number, z: number): void {
  const k = Math.min(1, 1 / 60 / Math.max(1 / 60, s.dur - s.t + 1 / 60));
  const dx = (x - s.pos[0]) * k;
  const dz = (z - s.pos[2]) * k;
  s.pos[0] += dx;
  s.pos[2] += dz;
  s.vel[0] = dx * 60;
  s.vel[2] = dz * 60;
  if (hyp(dx, dz) > 1e-6 && s.act === "glove") s.heading = headingOf(dx, dz);
}
