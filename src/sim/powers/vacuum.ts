import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, wrap } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { setAct } from "../world.ts";
import { busy, inReach, landed, shoot, turnInto, type Power } from "./shared.ts";

/**
 * `suck` 0.6: everybody in the cone before him, 7 m far and 0.6 rad to each side of `heading`, slides to `pos`, also with a lid. `units` = they, act "carried".
 * `heap` 0.4: there they lie, dizzy, within r 0.9 of `pos`, which is 2 m before him.
 */
export const CONE = { far: 7, half: 0.6 };
const SUCK = 0.6;
const HEAP = 2;
const R = 0.9;

export const vacuum: Power = {
  again: 2.8, tied: true, holds: true, reach: { range: CONE.far, speed: 25, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, SUCK);
    const caught = inReach(w, u, vacuum, goal).filter((c) => c === goal || Math.abs(wrap(headingOf(c.pos[0] - u.pos[0], c.pos[2] - u.pos[2]) - u.heading)) < CONE.half);
    const s = shoot(w, use, "suck", [u.pos[0] + dirX(u.heading) * HEAP, 0, u.pos[2] + dirZ(u.heading) * HEAP], u.heading, R, SUCK, CONE.far);
    pushOut(w.ground, s.pos, 0.6);
    for (const c of caught) {
      calm(w, c);
      setAct(c, "carried");
      c.carriedBy = u.id;
    }
    s.units = caught.map((c) => c.id);
  },
  step(w, s) {
    if (s.act === "heap") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const all = s.units!.map((id) => w.byId.get(id)!);
    all.forEach((c, i) => {
      // One in the middle, the others round him.
      const a = (i / Math.max(1, all.length - 1)) * Math.PI * 2;
      const r = i === 0 ? 0 : R - 0.2;
      const x = s.pos[0] + Math.cos(a) * r - c.pos[0];
      const z = s.pos[2] + Math.sin(a) * r - c.pos[2];
      const k = Math.min(1, STEP / Math.max(STEP, s.dur - s.t + STEP));
      c.pos[0] += x * k;
      c.pos[2] += z * k;
      if (hyp(x, z) > 0.1) c.heading = headingOf(-x, -z);
    });
    if (s.t < s.dur) return;
    for (const c of all) {
      c.carriedBy = undefined;
      pushOut(w.ground, c.pos, CROOK_R);
      makeDizzy(w, c);
    }
    s.use.hits = all.length;
    s.units = [];
    turnInto(s, "heap", 0.4);
    if (all.length) landed(w, s);
  },
};
