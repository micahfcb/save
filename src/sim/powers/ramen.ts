import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, setAct, units } from "../world.ts";
import { ahead, busy, landed, shoot, turnInto, type Power } from "./shared.ts";

/**
 * He cracks a long noodle like a whip, and slurps back whoever hangs on it.
 * `whip` 0.38: its tip `pos` flies up to 9 m along `heading` and winds round up to four whom it meets, r to each side, also with a lid. `units` = they, act "carried", and they stay where they are.
 * `slurp` 0.42: all of them slide back to him, into a row before his feet. `drop` 0.4: there they lie, dizzy. One "hit", at its start. A wall ends the whip earlier.
 */
const FAR = 9;
const TIME = 0.38;
const SPEED = FAR / TIME;
const HALF = 1.6;
/** Thinner than he is: beside a wall he would stand in it, and the whip would end where it begins. */
const THIN = 0.25;
const MOST = 4;
/** The row lies so far before him, and they so far apart. */
const ROW = { out: 2.3, gap: 1.05 };
const SLURP = 0.42;

export const ramen: Power = {
  tied: true, holds: true, over: true, again: 2.4, reach: { range: 7.5, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.55);
    const s = shoot(w, use, "whip", [u.pos[0], 0, u.pos[2]], u.heading, HALF, TIME, FAR);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
    s.units = [];
  },
  step(w, s) {
    if (s.act === "drop") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    if (s.act === "whip") {
      const x = s.pos[0];
      const z = s.pos[2];
      const go = cast(w.ground, x, z, dx, dz, SPEED * STEP, THIN, "ball");
      s.pos[0] += dx * go;
      s.pos[2] += dz * go;
      s.gone += go;
      for (const c of units(w)) {
        if (s.units!.length >= MOST || !isAwake(c) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R * 0.6) continue;
        calm(w, c);
        setAct(c, "carried");
        c.carriedBy = s.by;
        s.units!.push(c.id);
      }
      if (go < SPEED * STEP - 1e-9 || s.gone >= s.far - 1e-6) turnInto(s, "slurp", SLURP);
      return;
    }
    const u = w.byId.get(s.by)!;
    const all = s.units!.map((id) => w.byId.get(id)!);
    const left = Math.max(STEP, s.dur - s.t);
    all.forEach((c, i) => {
      const side = (i - (all.length - 1) / 2) * ROW.gap;
      const gx = u.pos[0] + dx * ROW.out - dz * side - c.pos[0];
      const gz = u.pos[2] + dz * ROW.out + dx * side - c.pos[2];
      const d = hyp(gx, gz);
      const k = d < 1e-6 ? 0 : Math.min(1, STEP / left);
      c.pos[0] += gx * k;
      c.pos[2] += gz * k;
      c.heading += 9 * STEP;
    });
    // The tip comes back to him too.
    s.pos[0] += (u.pos[0] + dx * ROW.out - s.pos[0]) * Math.min(1, STEP / left);
    s.pos[2] += (u.pos[2] + dz * ROW.out - s.pos[2]) * Math.min(1, STEP / left);
    if (s.t < s.dur) return;
    for (const c of all) {
      c.carriedBy = undefined;
      pushOut(w.ground, c.pos, CROOK_R);
      makeDizzy(w, c);
    }
    s.use.hits = all.length;
    s.units = [];
    turnInto(s, "drop", 0.4);
    if (all.length) landed(w, s);
  },
};
