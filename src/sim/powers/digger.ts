import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, setAct, units, type Body, type World } from "../world.ts";
import { ahead, busy, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * A scoop out of the ground. `dig`: a hump of sand runs to the marked one, up to 7 m, also under lids. `lift` 0.55: a big shovel comes up under him and up to two beside him within r (2.8),
 * `units` = they, act "carried", one stands on the other. `tip` 0.4: the stack has tumbled, all are dizzy at its start. One "hit".
 */
export const DIG = { far: 7, r: 2.8, many: 3, speed: 17, step: 1.25 };
const LIFT = 0.55;
const TIP = 0.4;

const near = (w: World, s: Shot): Body[] =>
  units(w)
    .filter((c) => isAwake(c) && hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) < s.r)
    .sort((a, b) => hyp(a.pos[0] - s.pos[0], a.pos[2] - s.pos[2]) - hyp(b.pos[0] - s.pos[0], b.pos[2] - s.pos[2]))
    .slice(0, DIG.many);

export const digger: Power = {
  again: 2.7, tied: true, holds: true, over: true, reach: { range: DIG.far, speed: DIG.speed, ground: false, lids: false },
  start(w, u, use, goal) {
    let x = u.pos[0] + dirX(u.heading) * 4;
    let z = u.pos[2] + dirZ(u.heading) * 4;
    if (goal) [x, z] = ahead(u, goal, DIG.speed);
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const goes = Math.max(0.12, hyp(x - u.pos[0], z - u.pos[2]) / DIG.speed);
    busy(u, 0.4);
    const s = shoot(w, use, "dig", [u.pos[0], 0, u.pos[2]], u.heading, DIG.r, goes);
    s.vel[0] = (x - u.pos[0]) / goes;
    s.vel[2] = (z - u.pos[2]) / goes;
  },
  step(w, s) {
    if (s.act === "dig") {
      s.pos[0] += s.vel[0] * STEP;
      s.pos[2] += s.vel[2] * STEP;
      if (s.t < s.dur) return;
      const caught = near(w, s);
      for (const c of caught) {
        calm(w, c);
        setAct(c, "carried");
        c.carriedBy = s.by;
      }
      s.units = caught.map((c) => c.id);
      turnInto(s, "lift", LIFT);
      return;
    }
    const all = s.units!.map((id) => w.byId.get(id)!);
    if (s.act === "lift") {
      const k = Math.min(1, s.t / 0.3);
      all.forEach((c, i) => {
        c.pos[0] += (s.pos[0] - c.pos[0]) * Math.min(1, STEP * 14);
        c.pos[2] += (s.pos[2] - c.pos[2]) * Math.min(1, STEP * 14);
        c.pos[1] = k * (0.9 + i * DIG.step);
      });
      if (s.t < s.dur) return;
      all.forEach((c, i) => {
        c.carriedBy = undefined;
        c.pos[0] += Math.sin(i * 2.1 + s.heading) * 0.9 * i;
        c.pos[2] -= Math.cos(i * 2.1 + s.heading) * 0.9 * i;
        pushOut(w.ground, c.pos, CROOK_R);
        makeDizzy(w, c);
      });
      s.use.hits = all.length;
      turnInto(s, "tip", TIP);
      if (all.length) landed(w, s);
      return;
    }
    if (s.t >= s.dur) s.act = "";
  },
};
