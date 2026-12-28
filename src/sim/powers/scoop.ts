/** A floor-level strip spreads ice into a row. The feet of crooks who touch it slide forward. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { slide, SLIDE_TIME } from "../ice-slide.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type Body, type World } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 15, FAR = 10.4, FADE = 0.31, MAX_HITS = 3;
type IceShot = Shot & { slides: { id: number; h: number; t: number }[] };

function stepSlides(w: World, s: IceShot): void {
  for (const a of s.slides) {
    const c = w.byId.get(a.id);
    if (c) slide(w, c, a.h, a.t);
    a.t += STEP;
  }
}
function slip(w: World, s: IceShot, c: Body, dx: number, dz: number, side = false): boolean {
  if (!reach(w, s, c, dx, dz, side)) return false;
  (s.units ??= []).push(c.id);
  s.slides.push({ id: c.id, h: s.heading, t: 0 });
  landed(w, s);
  return true;
}
export const scoop: Power = {
  again: 2.7,
  reach: { range: 9.5, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.3);
    const s = shoot(w, use, "skate", [u.pos[0], 0.04, u.pos[2]], u.heading, 0.82, FAR / SPEED, FAR, goal?.id) as IceShot;
    s.slides = [];
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, shot) {
    const s = shot as IceShot;
    stepSlides(w, s);
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "ice") {
      if (s.use.hits < MAX_HITS) {
        const c = units(w).find((u) => isAwake(u) && !s.met.has(u.id) && hyp(u.pos[0] - s.pos[0], u.pos[2] - s.pos[2]) < s.r);
        if (c) {
          slip(w, s, c, dirX(s.heading), dirZ(s.heading), true);
          s.dur = Math.max(s.dur, s.t + SLIDE_TIME - FADE);
        }
      }
      if (s.t >= s.dur) turnInto(s, "fade", FADE);
      return;
    }
    bend(w, s, 1.8, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const move = Math.min(s.far - s.gone, SPEED * STEP), go = cast(w.ground, x, z, dx, dz, move, 0.42, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    s.r = 0.82 + 0.28 * s.gone / s.far;
    let stop = go < move - 1e-9 || s.gone >= s.far - 1e-9;
    if (s.use.hits < MAX_HITS) {
      let first: Body | undefined, nearest = Infinity;
      for (const c of units(w)) {
        if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
        const d = (c.pos[0] - x) * dx + (c.pos[2] - z) * dz;
        if (d < -0.25 || d >= nearest || (go < move - 1e-9 && d > go)) continue;
        first = c;
        nearest = d;
      }
      if (first && !slip(w, s, first, dx, dz)) {
        turnInto(s, "fade", FADE);
        return;
      }
      stop ||= s.use.hits >= MAX_HITS;
    }
    if (stop) turnInto(s, "ice", SLIDE_TIME);
  },
};
