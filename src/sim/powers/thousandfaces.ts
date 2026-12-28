/** A floating disguise draws nearby crooks away from the team. */
import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const FAR = 9.2, RADIUS = 4.2, CAST = 0.24, LURE = 1.1, FADE = 0.24;
const MANY = 3, SPEED = 3.6;

function lure(w: World, s: Shot): void {
  const held = s.units ??= [];
  if (held.length < MANY) {
    const close = units(w).filter((c) => isAwake(c) && !s.met.has(c.id) && flatDist(c.pos, s.pos) < s.r)
      .sort((a, b) => flatDist(a.pos, s.pos) - flatDist(b.pos, s.pos));
    for (const c of close) {
      const x = s.pos[0] - c.pos[0], z = s.pos[2] - c.pos[2], d = hyp(x, z);
      if (d > 0.01 && cast(w.ground, c.pos[0], c.pos[2], x / d, z / d, d, CROOK_R, "walk") < d - 0.08) continue;
      makeStuck(w, c, 1.48);
      held.push(c.id);
      s.met.add(c.id);
      s.use.hits++;
      landed(w, s);
      if (held.length === MANY) break;
    }
  }
  for (const id of held) {
    const c = w.byId.get(id);
    if (!c || c.act !== "stuck") continue;
    c.dur = Math.max(c.dur, c.t + Math.max(0, LURE - s.t) + 0.38);
    const x = s.pos[0] - c.pos[0], z = s.pos[2] - c.pos[2], d = hyp(x, z);
    if (d <= 0.82 || s.t >= LURE - 0.2) {
      makeDizzy(w, c);
      continue;
    }
    const travel = cast(w.ground, c.pos[0], c.pos[2], x / d, z / d, Math.min(d - 0.82, SPEED * STEP), CROOK_R, "walk");
    c.pos[0] += x / d * travel;
    c.pos[2] += z / d * travel;
    c.heading = headingOf(x, z);
  }
}

export const thousandfaces: Power = {
  again: 2.8, over: true, reach: { range: 7.8, speed: 22, ground: true, lids: false },
  start(w, u, use, goal) {
    let far = 6.5;
    if (goal) {
      const [x, z] = ahead(u, goal, 22);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
      far = Math.min(FAR, Math.max(2.8, hyp(x - u.pos[0], z - u.pos[2]) + 1.45));
    }
    far = cast(w.ground, u.pos[0], u.pos[2], dirX(u.heading), dirZ(u.heading), far, CROOK_R + 0.12, "ball");
    busy(u, 0.25);
    shoot(w, use, "cast", [u.pos[0], 0.85, u.pos[2]], u.heading, RADIUS, CAST, far, goal?.id);
  },
  step(w, s) {
    if (s.act === "cast") {
      const moved = s.far * Math.min(1, s.t / s.dur), step = moved - s.gone;
      s.pos[0] += dirX(s.heading) * step;
      s.pos[2] += dirZ(s.heading) * step;
      s.gone = moved;
      if (s.t >= s.dur) turnInto(s, "lure", LURE);
    } else if (s.act === "lure") {
      lure(w, s);
      if (s.t >= s.dur) turnInto(s, "fade", FADE);
    } else if (s.t >= s.dur) s.act = "";
  },
};
