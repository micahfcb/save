/** One flying foil sticker. A free patch waits for the first shoe to cross it. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type Body, type World } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 13;
const FAR = 10.5;
const RADIUS = 0.82;
const CONTACT = 0.55;
const WAIT = 2.8;
const FADE = 0.36;

function stick(w: World, s: Shot, c: Body, dx: number, dz: number, underfoot: boolean): void {
  if (!reach(w, s, c, dx, dz, underfoot)) {
    turnInto(s, "fade", FADE);
    return;
  }
  s.pos[0] = c.pos[0];
  s.pos[1] = 0.025;
  s.pos[2] = c.pos[2];
  s.units = [c.id];
  turnInto(s, "stick", CONTACT);
  landed(w, s);
}
export const peely: Power = {
  again: 2.6,
  reach: { range: 10, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    let far = FAR;
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
      far = Math.min(FAR, Math.max(0.4, hyp(x - u.pos[0], z - u.pos[2])));
    }
    busy(u, 0.3);
    const s = shoot(w, use, "out", [u.pos[0], 0.18, u.pos[2]], u.heading, RADIUS, far / SPEED, far, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "stick") {
      if (!s.units) {
        const c = units(w).find((u) => isAwake(u) && hyp(u.pos[0] - s.pos[0], u.pos[2] - s.pos[2]) < RADIUS);
        if (c) stick(w, s, c, 0, 0, true);
      }
      if (s.t >= s.dur) turnInto(s, "fade", FADE);
      return;
    }
    bend(w, s, 2.1, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const move = Math.min(SPEED * STEP, s.far - s.gone), go = cast(w.ground, x, z, dx, dz, move, 0.25, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    s.pos[1] = 0.18 + 0.64 * Math.sin(Math.PI * s.gone / s.far);
    let first: Body | undefined, along = Infinity;
    for (const c of units(w)) {
      if (!isAwake(c) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > RADIUS + CROOK_R) continue;
      const d = (c.pos[0] - x) * dx + (c.pos[2] - z) * dz;
      if (d < -0.15 || d >= along || (go < move - 1e-9 && d > go)) continue;
      first = c;
      along = d;
    }
    if (first) stick(w, s, first, dx, dz, false);
    else if (go < move - 1e-9 || s.gone >= s.far - 1e-9) {
      s.pos[1] = 0.025;
      turnInto(s, "stick", WAIT);
    }
  },
};
