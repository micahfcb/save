/** Small solar grabbers follow three different crooks and leave them dizzy. */
import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type Body, type World } from "../world.ts";
import { ahead, bend, busy, inReach, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 15, FAR = 9.2, RADIUS = 0.53, GRIP = 0.22, FADE = 0.28;

function catchOne(w: World, s: Shot, c: Body, dx: number, dz: number): void {
  if (!reach(w, s, c, dx, dz)) {
    turnInto(s, "fade", FADE);
    return;
  }
  makeStuck(w, c, GRIP + 0.07);
  c.dur = Math.max(c.dur, GRIP + STEP * 2);
  s.pos = [c.pos[0] - dx * 0.34, 0.14, c.pos[2] - dz * 0.34];
  s.units = [c.id];
  turnInto(s, "grab", GRIP);
  landed(w, s);
}

export const dusty: Power = {
  again: 2.8, reach: { range: 8.75, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    const list = inReach(w, u, dusty, goal).slice(0, 3);
    busy(u, 0.3);
    for (const c of list.length ? list : [undefined]) {
      const [x, z] = c ? ahead(u, c, SPEED) : [u.pos[0] + dirX(u.heading) * FAR, u.pos[2] + dirZ(u.heading) * FAR];
      const h = headingOf(x - u.pos[0], z - u.pos[2]);
      const s = shoot(w, use, "seek", [u.pos[0], 0.14, u.pos[2]], h, RADIUS, FAR / SPEED, FAR, c?.id);
      s.vel[0] = dirX(h) * SPEED;
      s.vel[2] = dirZ(h) * SPEED;
    }
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "grab") {
      if (s.t < s.dur) return;
      const c = w.byId.get(s.units![0]);
      if (c?.act === "stuck") makeDizzy(w, c);
      turnInto(s, "fade", FADE);
      return;
    }
    bend(w, s, 4.4, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const move = Math.min(s.far - s.gone, SPEED * STEP), go = cast(w.ground, x, z, dx, dz, move, 0.34, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    let first: Body | undefined, near = Infinity;
    const goal = w.byId.get(s.goal), close = goal && isAwake(goal) ? [goal] : units(w);
    for (const c of close) {
      if (!isAwake(c) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > RADIUS + CROOK_R) continue;
      const d = (c.pos[0] - x) * dx + (c.pos[2] - z) * dz;
      if (d < -0.24 || d >= near || (go < move - 1e-9 && d > go)) continue;
      near = d;
      first = c;
    }
    if (first) catchOne(w, s, first, dx, dz);
    else if (go < move - 1e-9 || s.gone >= s.far - 1e-9) turnInto(s, "fade", FADE);
  },
};
