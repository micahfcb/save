/** One rolling candy spiral makes nearby crooks turn before they go dizzy. */
import { STEP } from "../../contract.ts";
import { shielded } from "../ball.ts";
import { makeStuck } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, isAwake, units } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

const SPEED = 13.24, RANGE = 9.40, FAR = 10.35, RING = 1.49, TURN = .60, MAX = 3;

export const lolly: Power = {
  again: 3.43, reach: { range: RANGE, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    busy(u, .30);
    const [x, z] = goal ? ahead(u, goal, SPEED) : [u.pos[0] + dirX(u.heading), u.pos[2] + dirZ(u.heading)];
    const h = headingOf(x - u.pos[0], z - u.pos[2]);
    const s = shoot(w, use, "spiral", [u.pos[0], .12, u.pos[2]], h, .68, .98, FAR, goal?.id);
    s.vel[0] = dirX(h) * SPEED;
    s.vel[2] = dirZ(h) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "swirl") {
      const a = STEP * 4.8, sn = Math.sin(a), cs = Math.cos(a);
      for (const id of s.units ?? []) {
        const c = w.byId.get(id);
        if (!c || c.act !== "stuck") continue;
        if (s.t >= s.dur) {
          if (reach(w, s, c, dirX(s.heading), dirZ(s.heading))) landed(w, s);
        } else {
          const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2];
          c.pos[0] = s.pos[0] + x * cs + z * sn;
          c.pos[2] = s.pos[2] - x * sn + z * cs;
          c.heading = headingOf(z, -x);
          pushOut(w.ground, c.pos, CROOK_R);
        }
      }
      if (s.t >= s.dur) turnInto(s, "fade", .21);
      return;
    }
    bend(w, s, 5.3, SPEED);
    const x = s.pos[0], z = s.pos[2], dx = dirX(s.heading), dz = dirZ(s.heading);
    const go = cast(w.ground, x, z, dx, dz, STEP * SPEED, .36, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    const foe = units(w).find(c => isAwake(c) && distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) <= s.r + CROOK_R);
    if (foe) {
      if (shielded(foe, dx, dz)) {
        reach(w, s, foe, dx, dz);
        turnInto(s, "fade", .21);
        return;
      }
      const others = units(w).filter(c => c !== foe && isAwake(c) && !shielded(c, dx, dz) && flatDist(c.pos, foe.pos) <= RING);
      others.sort((a, b) => flatDist(a.pos, foe.pos) - flatDist(b.pos, foe.pos));
      const caught = [foe, ...others.slice(0, MAX - 1)];
      s.pos = [foe.pos[0] - dz * .48, .12, foe.pos[2] + dx * .48];
      s.units = caught.map(c => c.id);
      s.r = RING;
      for (const c of caught) {
        makeStuck(w, c, TURN);
        c.dur = Math.max(c.dur, TURN + STEP * 2);
        c.mind.vx = c.mind.vz = 0;
      }
      turnInto(s, "swirl", TURN);
    } else if (go < SPEED * STEP - .001 || s.t >= s.dur || s.gone >= s.far) turnInto(s, "fade", .21);
  },
};
