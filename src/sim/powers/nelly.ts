/** One buoyant bubble scoops up a crook and puts him down dizzy. */
import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type Body, type World } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 16, FAR = 8.9, RADIUS = 0.82;
const START = 0.72, TOP = 2.8, LIFT = 0.72, POP = 0.3;

function enclose(w: World, s: Shot, c: Body, dx: number, dz: number): void {
  if (!reach(w, s, c, dx, dz)) {
    turnInto(s, "pop", POP);
    return;
  }
  makeStuck(w, c, LIFT + 0.07);
  c.dur = Math.max(c.dur, LIFT + 2 * STEP);
  s.pos = [c.pos[0], START, c.pos[2]];
  s.units = [c.id];
  turnInto(s, "lift", LIFT);
  landed(w, s);
}
export const nelly: Power = {
  again: 2.6, reach: { range: 8.5, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.27);
    const s = shoot(w, use, "out", [u.pos[0], START, u.pos[2]], u.heading, RADIUS, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "pop") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "lift") {
      const k = Math.min(1, s.t / s.dur), c = w.byId.get(s.units![0]);
      s.pos[1] = START + (TOP - START) * (2 * k - k * k);
      if (c?.act === "stuck") {
        c.pos[1] = Math.max(0, s.pos[1] - 0.57);
        if (k === 1) makeDizzy(w, c);
      }
      if (k === 1) turnInto(s, "pop", POP);
      return;
    }
    bend(w, s, 2.2, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const move = Math.min(s.far - s.gone, SPEED * STEP), go = cast(w.ground, x, z, dx, dz, move, 0.36, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    let first: Body | undefined, closest = Infinity;
    for (const c of units(w)) {
      if (!isAwake(c) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > RADIUS + CROOK_R) continue;
      const d = (c.pos[0] - x) * dx + (c.pos[2] - z) * dz;
      if (d < -0.22 || d >= closest || (go < move - 1e-9 && d > go)) continue;
      first = c;
      closest = d;
    }
    if (first) enclose(w, s, first, dx, dz);
    else if (go < move - 1e-9 || s.gone >= s.far - 1e-9) turnInto(s, "pop", POP);
  },
};
