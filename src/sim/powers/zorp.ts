import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, setAct, units, type Body, type World } from "../world.ts";
import { ahead, busy, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * No gravity. `ring`: a glowing ring slides over the floor to the marked one, up to 8 m, also under lids. `rise` 0.8: he and up to two beside him within r (2.9) float up slowly and turn, act "carried",
 * `units` = they. `drop` 0.4: gravity is back, all of them are dizzy at its start. One "hit".
 */
export const FLOAT = { far: 8, r: 2.9, many: 3, speed: 17, high: 2.3 };
const RISE = 0.8;
const DROP = 0.4;

const near = (w: World, s: Shot): Body[] => {
  const far = (c: Body) => hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]);
  return units(w).filter((c) => isAwake(c) && far(c) < s.r).sort((a, b) => far(a) - far(b)).slice(0, FLOAT.many);
};

export const zorp: Power = {
  again: 2.8, tied: true, holds: true, over: true, reach: { range: FLOAT.far, speed: FLOAT.speed, ground: false, lids: false },
  start(w, u, use, goal) {
    let x = u.pos[0] + dirX(u.heading) * 4;
    let z = u.pos[2] + dirZ(u.heading) * 4;
    if (goal) [x, z] = ahead(u, goal, FLOAT.speed);
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const goes = Math.max(0.12, hyp(x - u.pos[0], z - u.pos[2]) / FLOAT.speed);
    busy(u, 0.4);
    const s = shoot(w, use, "ring", [u.pos[0], 0, u.pos[2]], u.heading, FLOAT.r, goes);
    s.vel[0] = (x - u.pos[0]) / goes;
    s.vel[2] = (z - u.pos[2]) / goes;
  },
  step(w, s) {
    if (s.act === "ring") {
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
      turnInto(s, "rise", RISE);
      return;
    }
    if (s.act === "rise") {
      const all = s.units!.map((id) => w.byId.get(id)!);
      const k = Math.min(1, s.t / s.dur);
      all.forEach((c, i) => {
        c.pos[1] = FLOAT.high * k * (2 - k) * (1 - 0.18 * i);
        c.heading += STEP * (i % 2 ? -1.4 : 1.4);
      });
      if (s.t < s.dur) return;
      for (const c of all) {
        c.carriedBy = undefined;
        c.pos[1] = 0;
        pushOut(w.ground, c.pos, CROOK_R);
        makeDizzy(w, c);
      }
      s.use.hits = all.length;
      turnInto(s, "drop", DROP);
      if (all.length) landed(w, s);
      return;
    }
    if (s.t >= s.dur) s.act = "";
  },
};
