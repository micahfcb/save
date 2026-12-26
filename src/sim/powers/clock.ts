import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { flatDist, setAct } from "../world.ts";
import { busy, inReach, landed, shoot, turnInto, type Power } from "./shared.ts";

/**
 * Time stands still. `stop` 0.8: a large glass dial lies round the marked one, one hand runs round it, and up to four who are on it stand like statues, lids too. `units` = they, act "carried".
 * `pos` is its middle on the ground, `r` 3.8. `ring` 0.45: the bell rings, and they are dizzy.
 */
export const DIAL = { r: 3.8, far: 8, many: 4 };
const STOP = 0.8, RING = 0.45;

export const clock: Power = {
  again: 2.1, tied: true, holds: true, over: true, reach: { range: DIAL.far, speed: 30, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, 0.4);
    const first = goal ?? inReach(w, u, clock, undefined)[0];
    const near = first ? inReach(w, u, clock, first).filter((c) => flatDist(c.pos, first.pos) < DIAL.r * 1.5) : [];
    // The dial lies where it reaches the most of them, but always the marked one.
    let x = first?.pos[0] ?? u.pos[0], z = first?.pos[2] ?? u.pos[2];
    if (near.length > 1) {
      const mx = near.reduce((a, c) => a + c.pos[0], 0) / near.length, mz = near.reduce((a, c) => a + c.pos[2], 0) / near.length;
      const d = Math.hypot(mx - x, mz - z), k = d > 0 ? Math.min(1, (DIAL.r - 0.6) / d) : 0;
      x += (mx - x) * k;
      z += (mz - z) * k;
    }
    const s = shoot(w, use, "stop", [x, 0, z], u.heading, DIAL.r, STOP, DIAL.far);
    const caught = near.filter((c) => Math.hypot(c.pos[0] - x, c.pos[2] - z) < DIAL.r).slice(0, DIAL.many);
    for (const c of caught) {
      calm(w, c);
      setAct(c, "carried");
      c.carriedBy = u.id;
    }
    s.units = caught.map((c) => c.id);
  },
  step(w, s) {
    if (s.act === "ring") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.t < s.dur - STEP) return;
    const all = s.units!.map((id) => w.byId.get(id)!);
    for (const c of all) {
      c.carriedBy = undefined;
      makeDizzy(w, c);
    }
    s.use.hits = all.length;
    s.units = [];
    turnInto(s, "ring", RING);
    if (all.length) landed(w, s);
  },
};
