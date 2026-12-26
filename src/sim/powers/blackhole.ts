import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, setAct } from "../world.ts";
import { busy, inReach, landed, shoot, turnInto, type Power } from "./shared.ts";

/**
 * `hole` 0.75: a small black hole opens at the marked one. He and up to three around him, lids too, fly round it in a spiral, closer and closer. `units` = they, act "carried".
 * `r` is its pull, 3.6 m, and `pos` its middle on the ground. `heap` 0.45: it shuts with a plop, and there they lie, dizzy.
 */
export const HOLE = { r: 3.6, far: 7, many: 4, turns: 1.1 };
const PULL = 0.75;
const HEAP = 0.45;

export const blackhole: Power = {
  again: 2.6, tied: true, holds: true, over: true, reach: { range: HOLE.far, speed: 25, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, 0.35);
    const first = goal ?? inReach(w, u, blackhole, undefined)[0];
    const caught = first ? inReach(w, u, blackhole, first).filter((c) => flatDist(c.pos, first.pos) < HOLE.r).slice(0, HOLE.many) : [];
    const n = caught.length || 1;
    const x = first ? caught.reduce((sum, c) => sum + c.pos[0], 0) / n : u.pos[0] + dirX(u.heading) * 3.5;
    const z = first ? caught.reduce((sum, c) => sum + c.pos[2], 0) / n : u.pos[2] + dirZ(u.heading) * 3.5;
    const s = shoot(w, use, "hole", [x, 0, z], u.heading, HOLE.r, PULL, HOLE.far);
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
    const left = Math.max(STEP, s.dur - s.t + STEP);
    const turn = ((HOLE.turns * Math.PI * 2) / s.dur) * STEP;
    all.forEach((c, i) => {
      const x = c.pos[0] - s.pos[0];
      const z = c.pos[2] - s.pos[2];
      const d = hyp(x, z);
      const a = d > 0.05 ? Math.atan2(z, x) + turn : (i / all.length) * Math.PI * 2;
      const want = all.length > 1 ? 0.7 : 0;
      const r = d + (want - d) * Math.min(1, STEP / left);
      c.pos[0] = s.pos[0] + Math.cos(a) * r;
      c.pos[2] = s.pos[2] + Math.sin(a) * r;
      c.heading = headingOf(-Math.sin(a), Math.cos(a));
    });
    if (s.t < s.dur) return;
    for (const c of all) {
      c.carriedBy = undefined;
      pushOut(w.ground, c.pos, CROOK_R);
      makeDizzy(w, c);
    }
    s.use.hits = all.length;
    s.units = [];
    turnInto(s, "heap", HEAP);
    if (all.length) landed(w, s);
  },
};
