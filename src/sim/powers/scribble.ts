import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, setAct } from "../world.ts";
import { busy, inReach, landed, shoot, turnInto, type Power } from "./shared.ts";

/**
 * `loop` 0.35: a line of crayon runs around the marked one and up to two who stand near him, also around their lids. `units` = they, act "carried", they stand still.
 * `pull` 0.25: it gets tight, `r` 2.7 to 1, and they slide together. `knot` 0.4: there they lie, dizzy, and the line fades. One "hit", at the start of `knot`.
 */
export const LOOP = { r: 2.7, tight: 1, many: 3, far: 7 };
const DRAW = 0.35;
const PULL = 0.25;
const KNOT = 0.4;

export const scribble: Power = {
  again: 2.8, tied: true, holds: true, reach: { range: LOOP.far, speed: 25, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, DRAW);
    const first = goal ?? inReach(w, u, scribble, undefined)[0];
    const caught = first ? inReach(w, u, scribble, first).filter((c) => flatDist(c.pos, first.pos) < LOOP.r * 1.4).slice(0, LOOP.many) : [];
    const n = caught.length || 1;
    const x = first ? caught.reduce((sum, c) => sum + c.pos[0], 0) / n : u.pos[0] + dirX(u.heading) * 3.5;
    const z = first ? caught.reduce((sum, c) => sum + c.pos[2], 0) / n : u.pos[2] + dirZ(u.heading) * 3.5;
    const s = shoot(w, use, "loop", [x, 0, z], u.heading, LOOP.r, DRAW, LOOP.far);
    for (const c of caught) {
      calm(w, c);
      setAct(c, "carried");
      c.carriedBy = u.id;
    }
    s.units = caught.map((c) => c.id);
  },
  step(w, s) {
    if (s.act === "knot") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "loop") {
      if (s.t >= s.dur) turnInto(s, "pull", PULL);
      return;
    }
    const all = s.units!.map((id) => w.byId.get(id)!);
    const k = Math.min(1, STEP / Math.max(STEP, s.dur - s.t + STEP));
    s.r += (LOOP.tight - s.r) * k;
    all.forEach((c, i) => {
      const a = (i / all.length) * Math.PI * 2 + s.heading;
      const r = all.length > 1 ? LOOP.tight - 0.35 : 0;
      const x = s.pos[0] + Math.cos(a) * r - c.pos[0];
      const z = s.pos[2] + Math.sin(a) * r - c.pos[2];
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
    turnInto(s, "knot", KNOT);
    if (all.length) landed(w, s);
  },
};
