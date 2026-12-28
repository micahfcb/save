/** A squeeze of mustard leaves a curved, slippery line for any crook who crosses it. */
import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

type Trail = Shot & { dots: V3[]; slides: { id: number; t: number }[] };
const FAR = 9, DRAW = 0.58, SLICK = 0.52, FADE = 0.24;
function slippery(w: World, s: Trail): void {
  let hit = false;
  for (const c of units(w)) {
    if (!isAwake(c) || s.met.has(c.id)) continue;
    const near = s.dots.some((a, i) => {
      const b = s.dots[i + 1] ?? a;
      return distToLine(c.pos[0], c.pos[2], a[0], a[2], b[0], b[2]) <= s.r + 0.4;
    });
    if (!near) continue;
    reach(w, s, c, 0, 0, true);
    makeStuck(w, c, DRAW + SLICK + 0.12);
    c.dur = Math.max(c.dur, DRAW + SLICK + 0.12);
    s.slides.push({ id: c.id, t: 0 });
    (s.units ??= []).push(c.id);
    hit = true;
  }
  if (hit) landed(w, s);
}
function skid(w: World, s: Trail): void {
  for (const slide of s.slides) {
    const c = w.byId.get(slide.id);
    if (c?.act !== "stuck" || slide.t >= 0.31) continue;
    slide.t += STEP;
    const dx = dirX(s.heading), dz = dirZ(s.heading);
    const d = cast(w.ground, c.pos[0], c.pos[2], dx, dz, Math.max(0, 4.5 * (1 - slide.t / 0.31) * STEP), 0.45, "walk");
    c.pos[0] += dx * d;
    c.pos[2] += dz * d;
  }
}
function settle(w: World, s: Trail): void {
  for (const id of s.units ?? []) {
    const c = w.byId.get(id);
    if (c?.act === "stuck") makeDizzy(w, c);
  }
  turnInto(s, "fade", FADE);
}

export const frank: Power = {
  again: 2.7, over: true, reach: { range: FAR, speed: FAR / DRAW, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, FAR / DRAW);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.24);
    const p: V3 = [u.pos[0], 0.08, u.pos[2]];
    const s = shoot(w, use, "squirt", p, u.heading, 0.8, DRAW, FAR, goal?.id) as Trail;
    s.dots = [p];
    s.slides = [];
  },
  step(w, shot) {
    const s = shot as Trail;
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    skid(w, s);
    if (s.act === "slick") {
      slippery(w, s);
      if (s.t >= s.dur) settle(w, s);
      return;
    }
    const k = Math.min(1, s.t / s.dur), a = s.dots[0];
    const curve = 0.78 * Math.sin(k * Math.PI * 2);
    const x = a[0] + dirX(s.heading) * s.far * k + dirZ(s.heading) * curve;
    const z = a[2] + dirZ(s.heading) * s.far * k - dirX(s.heading) * curve;
    const dx = x - s.pos[0], dz = z - s.pos[2], span = hyp(dx, dz);
    if (span > 1e-6) {
      const d = cast(w.ground, s.pos[0], s.pos[2], dx / span, dz / span, span, 0.27, "ball");
      s.pos[0] += dx * d / span;
      s.pos[2] += dz * d / span;
      s.dots.push([s.pos[0], 0.08, s.pos[2]]);
      slippery(w, s);
      if (d < span - 0.001) {
        turnInto(s, "slick", SLICK);
        return;
      }
    }
    if (k >= 1) turnInto(s, "slick", SLICK);
  },
};
