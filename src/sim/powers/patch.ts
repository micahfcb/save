/** Three low blankets can tuck in three crooks, if they reach each one. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake } from "../world.ts";
import { ahead, bend, busy, inReach, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 13.5, RANGE = 9.3, FAR = 10.18;

export const patch: Power = {
  again: 3.15, reach: { range: RANGE, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    busy(u, .28);
    const targets = inReach(w, u, patch, goal).slice(0, 3);
    for (const target of targets) {
      const [x, z] = ahead(u, target, SPEED), h = headingOf(x - u.pos[0], z - u.pos[2]);
      const s = shoot(w, use, "throw", [u.pos[0], 0, u.pos[2]], h, .69, .97, FAR, target.id);
      s.vel[0] = dirX(h) * SPEED;
      s.vel[2] = dirZ(h) * SPEED;
    }
    if (targets.length === 0) shoot(w, use, "fade", [u.pos[0], 0, u.pos[2]], u.heading, .69, .19);
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const goal = w.byId.get(s.goal);
    if (s.act === "cover") {
      if (!goal || goal.act !== "dizzy" || s.t >= s.dur) turnInto(s, "fade", .20);
      else s.pos = [goal.pos[0], 0, goal.pos[2]];
      return;
    }
    if (!goal || !isAwake(goal) || s.t >= s.dur || s.gone >= s.far) {
      turnInto(s, "fade", .20);
      return;
    }
    bend(w, s, 5.7, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const go = cast(w.ground, x, z, dx, dz, SPEED * STEP, .33, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    if (distToLine(goal.pos[0], goal.pos[2], x, z, s.pos[0], s.pos[2]) <= s.r + CROOK_R) {
      if (reach(w, s, goal, dx, dz)) {
        s.pos = [goal.pos[0], 0, goal.pos[2]];
        s.units = [goal.id];
        landed(w, s);
        turnInto(s, "cover", .58);
      } else turnInto(s, "fade", .20);
    } else if (go < SPEED * STEP - .001) turnInto(s, "fade", .20);
  },
};
