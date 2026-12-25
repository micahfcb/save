import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { BALL, CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, inReach, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/** Three balls at once, each at another one: the nearest three. `ball` up to 0.6 s, 11 m at 19 m/s, r 0.4, `units` = whom it flies to. Then `pop` 0.2. Balls without a goal fly out to the sides. */
const SPEED = 19;
const FAR = 11;
const FAN = [0, 0.35, -0.35];

export const pitch: Power = {
  again: 2.4, reach: { range: FAR, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    const list = inReach(w, u, pitch, goal);
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, 0.3);
    for (let i = 0; i < 3; i++) {
      const c = list[i];
      const to = c && ahead(u, c, SPEED);
      const h = to ? headingOf(to[0] - u.pos[0], to[1] - u.pos[2]) : u.heading + FAN[i];
      const s = shoot(w, use, "ball", [u.pos[0], 0.45, u.pos[2]], h, BALL.r, (FAR) / SPEED, FAR, c?.id ?? 0);
      if (c) s.units = [c.id];
      fly(s, h);
    }
  },
  step(w, s) {
    if (s.act === "pop") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const c = w.byId.get(s.goal);
    if (c && isAwake(c) && hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) > 1) {
      const t = hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) / SPEED;
      fly(s, headingOf(c.pos[0] + c.vel[0] * t - s.pos[0], c.pos[2] + c.vel[2] * t - s.pos[2]));
    }
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    const x = s.pos[0];
    const z = s.pos[2];
    const go = cast(w.ground, x, z, dx, dz, SPEED * STEP, BALL.r, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    let stopped = go < SPEED * STEP - 1e-9 || s.gone >= s.far;
    for (const o of units(w)) {
      if (!isAwake(o) || distToLine(o.pos[0], o.pos[2], x, z, s.pos[0], s.pos[2]) > CROOK_R + s.r) continue;
      if (reach(w, s, o, dx, dz)) landed(w, s);
      stopped = true;
      break;
    }
    if (stopped) turnInto(s, "pop", 0.2);
  },
};
function fly(s: Shot, h: number): void {
  s.heading = h;
  s.vel[0] = dirX(h) * SPEED;
  s.vel[2] = dirZ(h) * SPEED;
}
