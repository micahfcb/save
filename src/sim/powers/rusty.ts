/** A ground-level sprig opens into moss that catches nearby crooks. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 13.2, RANGE = 9.35, FAR = 10.33, GROW = 1.42, MAX = 3;

export const rusty: Power = {
  again: 3.4, reach: { range: RANGE, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    busy(u, .30);
    const [x, z] = goal ? ahead(u, goal, SPEED) : [u.pos[0] + dirX(u.heading), u.pos[2] + dirZ(u.heading)];
    const h = headingOf(x - u.pos[0], z - u.pos[2]);
    const s = shoot(w, use, "sprig", [u.pos[0], .12, u.pos[2]], h, .62, .98, FAR, goal?.id);
    s.vel[0] = dirX(h) * SPEED;
    s.vel[2] = dirZ(h) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "moss") {
      if (s.t >= s.dur) return turnInto(s, "fade", .22);
      for (const c of units(w)) {
        if (s.use.hits >= MAX) break;
        if (!isAwake(c) || s.met.has(c.id) || flatDist(c.pos, s.pos) > GROW) continue;
        if (reach(w, s, c, dirX(s.heading), dirZ(s.heading))) {
          (s.units ??= []).push(c.id);
          landed(w, s);
        }
      }
      return;
    }
    bend(w, s, 5.4, SPEED);
    const x = s.pos[0], z = s.pos[2], dx = dirX(s.heading), dz = dirZ(s.heading);
    const go = cast(w.ground, x, z, dx, dz, STEP * SPEED, .37, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    const foe = units(w).find(c => isAwake(c) && distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) <= s.r + CROOK_R);
    if (foe) {
      if (reach(w, s, foe, dx, dz)) {
        s.pos = [foe.pos[0], .12, foe.pos[2]];
        s.units = [foe.id];
        landed(w, s);
        turnInto(s, "moss", .86);
      } else turnInto(s, "fade", .20);
    } else if (go < SPEED * STEP - .001 || s.t >= s.dur || s.gone >= s.far) turnInto(s, "fade", .20);
  },
};
