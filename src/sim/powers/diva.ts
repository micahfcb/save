import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck, tough } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import { hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type World } from "../world.ts";
import { busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/** A visible chord travels outwards. Crooks sway in time before losing their balance. */
const SPEED = 17, FAR = 10, MAX = 3;

function sway(w: World, s: Shot): void {
  for (const [i, id] of s.units!.entries()) {
    const c = w.byId.get(id);
    if (c?.act !== "stuck") continue;
    const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z) || 1;
    const rhythm = (s.act === "ring" ? s.t : FAR / SPEED + s.t) * 15 + i * 1.56;
    const move = (Math.sin(rhythm) - Math.sin(rhythm - STEP * 15)) * .29;
    c.pos[0] += z * move / d;
    c.pos[2] -= x * move / d;
    pushOut(w.ground, c.pos, CROOK_R);
  }
}

export const diva: Power = {
  again: 3.25, reach: { range: FAR, speed: SPEED, ground: true, lids: false },
  over: true,
  holds: true,
  start(w, u, use) {
    busy(u, .40);
    const s = shoot(w, use, "ring", [u.pos[0], .10, u.pos[2]], u.heading, .35, FAR / SPEED);
    s.units = [];
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    sway(w, s);
    if (s.act === "sway") {
      if (s.t < s.dur) return;
      for (const id of s.units!) {
        const c = w.byId.get(id);
        if (c?.act === "stuck") makeDizzy(w, c);
      }
      s.units = [];
      turnInto(s, "fade", .28);
      return;
    }
    s.r = Math.min(FAR, .35 + SPEED * s.t);
    for (const c of units(w)) {
      if (s.units!.length >= MAX) break;
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z);
      if (d > s.r + .27 || (d > .1 && cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, .14, "ball") < d - .04)) continue;
      reach(w, s, c, 0, 0, true);
      makeStuck(w, c, 1.5 / tough(w));
      s.units!.push(c.id);
      landed(w, s);
    }
    if (s.t >= s.dur) turnInto(s, "sway", .38);
  },
};
