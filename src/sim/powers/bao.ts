import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, setAct } from "../world.ts";
import { ahead, busy, inReach, landed, shoot, turnInto, type Power } from "./shared.ts";

/**
 * A puff of warm steam. `puff`: a small cloud runs over the ground to the marked one. `lift` 0.82: there it wells up and lifts him and up to two around him, lids too. They bob in the air, `units` = they, act "carried".
 * `down` 0.4: the cloud is gone and they plop down, dizzy. One "hit". `r` is the reach of the cloud, `pos` its middle on the ground.
 */
export const CLOUD = { far: 8, r: 2.7, many: 3, speed: 15, high: 2.5 };
const LIFT = 0.82;
const DOWN = 0.4;

export const bao: Power = {
  again: 3, holds: true, over: true, reach: { range: CLOUD.far, speed: CLOUD.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    const first = goal ?? inReach(w, u, bao, undefined)[0];
    const [x, z] = first ? ahead(u, first, CLOUD.speed) : [u.pos[0] + Math.sin(u.heading) * 4, u.pos[2] - Math.cos(u.heading) * 4];
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const goes = Math.max(0.12, hyp(x - u.pos[0], z - u.pos[2]) / CLOUD.speed);
    busy(u, 0.35);
    const s = shoot(w, use, "puff", [u.pos[0], 0, u.pos[2]], u.heading, CLOUD.r, goes, CLOUD.far, first?.id);
    s.vel[0] = (x - u.pos[0]) / goes;
    s.vel[2] = (z - u.pos[2]) / goes;
    s.units = [];
  },
  step(w, s) {
    if (s.act === "puff") {
      s.pos[0] += s.vel[0] * STEP;
      s.pos[2] += s.vel[2] * STEP;
      if (s.t < s.dur) return;
      pushOut(w.ground, s.pos, 0.5);
      const u = w.byId.get(s.by)!, first = w.byId.get(s.goal);
      const caught = inReach(w, u, { ...bao, reach: { ...bao.reach, range: 99 } }, first).filter((c) => flatDist(c.pos, s.pos) < s.r).slice(0, CLOUD.many);
      for (const c of caught) {
        calm(w, c);
        setAct(c, "carried");
        c.carriedBy = s.by;
      }
      s.units = caught.map((c) => c.id);
      turnInto(s, "lift", LIFT);
      return;
    }
    if (s.act === "down") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const all = s.units!.map((id) => w.byId.get(id)!), k = Math.min(1, s.t / 0.35), e = k * (2 - k);
    all.forEach((c, i) => {
      // Together on the cloud, but side by side.
      const a = (i / Math.max(1, all.length)) * Math.PI * 2 + s.t * 1.2, r = all.length > 1 ? 1 : 0;
      c.pos[0] += (s.pos[0] + Math.cos(a) * r - c.pos[0]) * Math.min(1, STEP * 6);
      c.pos[2] += (s.pos[2] + Math.sin(a) * r - c.pos[2]) * Math.min(1, STEP * 6);
      c.pos[1] = CLOUD.high * e + Math.sin(s.t * 8 + i * 2) * 0.22 * k;
      c.heading += STEP * 2;
    });
    if (s.t < s.dur) return;
    for (const c of all) {
      c.carriedBy = undefined;
      pushOut(w.ground, c.pos, CROOK_R);
      makeDizzy(w, c);
    }
    s.use.hits = all.length;
    s.units = [];
    turnInto(s, "down", DOWN);
    if (all.length) landed(w, s);
  },
};
