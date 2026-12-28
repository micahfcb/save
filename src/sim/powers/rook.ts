/** The hero skates down one line, sweeping through the crooks along it. */
import { HOVER, STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, isFit, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const FAR = 9.2, SPEED = 15.9, READY = 0.18, SKID = 0.28, FADE = 0.24;

function sweep(w: World, s: Shot, x: number, z: number, dx: number, dz: number): void {
  let hit = false;
  for (const c of units(w)) {
    if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
    const cx = c.pos[0] - s.pos[0], cz = c.pos[2] - s.pos[2], d = hyp(cx, cz);
    if (d > 0.18 && cast(w.ground, s.pos[0], s.pos[2], cx / d, cz / d, d, 0.22, "ball") < d - 0.04) continue;
    reach(w, s, c, dx, dz, true);
    (s.units ??= []).push(c.id);
    hit = true;
  }
  if (hit) landed(w, s);
}

export const rook: Power = {
  again: 2.65, over: true, reach: { range: FAR, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, READY + FAR / SPEED + 0.14);
    shoot(w, use, "ready", [u.pos[0], 0.03, u.pos[2]], u.heading, 0.83, READY, FAR, goal?.id);
  },
  step(w, s) {
    if (s.act === "skid") {
      if (s.t >= s.dur) turnInto(s, "fade", FADE);
      return;
    }
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const u = w.byId.get(s.by);
    if (!u || !isFit(u) || u.act === "squashed" || u.carries !== undefined) {
      turnInto(s, "skid", SKID);
      return;
    }
    if (s.act === "ready") {
      s.pos[0] = u.pos[0];
      s.pos[2] = u.pos[2];
      if (s.t >= s.dur) {
        turnInto(s, "slide", FAR / SPEED);
        u.mind.safe = Math.max(u.mind.safe, s.dur);
      }
      return;
    }
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const span = Math.min(SPEED * STEP, Math.max(0, s.far - s.gone));
    const d = cast(w.ground, x, z, dx, dz, span, 0.56, "walk");
    s.pos[0] += dx * d;
    s.pos[2] += dz * d;
    s.gone += d;
    u.pos[0] = s.pos[0];
    u.pos[1] = HOVER;
    u.pos[2] = s.pos[2];
    u.mind.vx = u.mind.vz = 0;
    sweep(w, s, x, z, dx, dz);
    if (d < span - 0.001 || s.gone >= s.far - 0.001) turnInto(s, "skid", SKID);
  },
};
