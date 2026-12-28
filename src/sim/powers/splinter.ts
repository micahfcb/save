/** A mallet taps a loose wood offcut. Its ripple lifts crooks off their feet. */
import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { isAwake, units, type Body, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const RAISE = 0.28, RIPPLE = 0.53, FADE = 0.28, HOP = 0.27, MAX = 2.45;
const SPEED = 22, FAR = 7.3;
type Offcut = Shot & { hops: { id: number; t: number }[] };

function stepHops(w: World, s: Offcut): void {
  for (const h of s.hops) {
    const c = w.byId.get(h.id);
    if (c?.act !== "stuck") continue;
    h.t += STEP;
    const k = Math.min(1, h.t / HOP);
    c.pos[1] = 1.11 * 4 * k * (1 - k);
    if (k >= 1) makeDizzy(w, c);
  }
}
function bump(w: World, s: Offcut, c: Body): void {
  reach(w, s, c, 0, 0, true);
  makeStuck(w, c, HOP + 0.07);
  c.dur = Math.max(c.dur, HOP + STEP * 2);
  (s.units ??= []).push(c.id);
  s.hops.push({ id: c.id, t: 0 });
}

export const splinter: Power = {
  again: 2.7, over: true, reach: { range: FAR, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    let far = FAR;
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
      far = Math.min(FAR, hyp(x - u.pos[0], z - u.pos[2]));
    }
    const dx = dirX(u.heading), dz = dirZ(u.heading), d = cast(w.ground, u.pos[0], u.pos[2], dx, dz, far, 0.4, "ball");
    busy(u, RAISE + 0.03);
    const s = shoot(w, use, "raise", [u.pos[0] + dx * d, 0.12, u.pos[2] + dz * d], u.heading, 0.45, RAISE) as Offcut;
    s.hops = [];
  },
  step(w, shot) {
    const s = shot as Offcut;
    if (s.act === "raise") {
      if (s.t >= s.dur) turnInto(s, "ripple", RIPPLE);
      return;
    }
    stepHops(w, s);
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const k = Math.min(1, s.t / s.dur);
    s.r = 0.45 + (MAX - 0.45) * k;
    let got = false;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id) || hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) > s.r + 0.35) continue;
      const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z);
      if (d > 0.2 && cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, 0.22, "ball") < d - 0.05) continue;
      bump(w, s, c);
      got = true;
    }
    if (got) landed(w, s);
    if (k >= 1) turnInto(s, "fade", FADE);
  },
};
