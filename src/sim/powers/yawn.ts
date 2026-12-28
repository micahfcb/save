/** A floating feather settles in a soft cloud. Crooks who breathe it stop and doze off. */
import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type World } from "../world.ts";
import { ahead, bend, busy, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const FAR = 9.6, SPEED = 10.9, CLOUD = 1.3, DROWSE = 0.4, FADE = 0.35;

function doze(w: World, s: Shot): void {
  let reached = false;
  for (const c of units(w)) {
    if (!isAwake(c) || s.met.has(c.id) || hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) > s.r + CROOK_R) continue;
    const dx = c.pos[0] - s.pos[0], dz = c.pos[2] - s.pos[2], d = hyp(dx, dz);
    if (d > 0.2 && cast(w.ground, s.pos[0], s.pos[2], dx / d, dz / d, d, 0.22, "ball") < d - 0.05) continue;
    makeStuck(w, c, DROWSE + 0.14);
    c.dur = Math.max(c.dur, DROWSE + STEP * 2);
    s.met.add(c.id);
    (s.units ??= []).push(c.id);
    s.use.hits++;
    reached = true;
  }
  if (reached) landed(w, s);
}

export const yawn: Power = {
  again: 2.7, over: true, reach: { range: FAR, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.27);
    const s = shoot(w, use, "drift", [u.pos[0], 1.44, u.pos[2]], u.heading, 0.46, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(s.heading) * SPEED;
    s.vel[2] = dirZ(s.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "drowse") {
      s.r = 0.46 + (CLOUD - 0.46) * Math.min(1, s.t / (DROWSE * 0.72));
      doze(w, s);
      if (s.t >= s.dur) {
        for (const id of s.units ?? []) {
          const c = w.byId.get(id);
          if (c?.act === "stuck") makeDizzy(w, c);
        }
        turnInto(s, "fade", FADE);
      }
      return;
    }
    bend(w, s, 1.8, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const d = cast(w.ground, x, z, dx, dz, SPEED * STEP, 0.32, "ball");
    s.pos[0] += dx * d;
    s.pos[2] += dz * d;
    s.gone += d;
    s.pos[1] = 1.44 - 0.73 * Math.min(1, s.gone / FAR) + 0.12 * Math.sin(s.t * 18);
    const touches = units(w).some((c) => isAwake(c) && distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) <= 0.42 + CROOK_R);
    if (!touches && d >= SPEED * STEP - 0.001 && s.gone < s.far) return;
    turnInto(s, "drowse", DROWSE);
    doze(w, s);
  },
};
