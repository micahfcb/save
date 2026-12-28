import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { flatDist, isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const CLAP = { far: 7.7, speed: 17.5, r: 2.55, dur: 0.46, meet: 0.22, crumbs: 0.22, many: 3 };

function smack(w: World, s: Shot): void {
  const close = units(w).filter(c => isAwake(c) && flatDist(c.pos, s.pos) < s.r)
    .sort((a, b) => flatDist(a.pos, s.pos) - flatDist(b.pos, s.pos)).slice(0, CLAP.many);
  s.units = close.map(c => c.id);
  for (const c of close) reach(w, s, c, 0, 0, true);
  if (close.length) landed(w, s);
}

function squeeze(w: World, s: Shot): void {
  const ids = s.units ?? [], dx = dirX(s.heading), dz = dirZ(s.heading);
  for (const [i, id] of ids.entries()) {
    const c = w.byId.get(id);
    if (c?.act !== "dizzy") continue;
    const offset = (i - (ids.length - 1) / 2) * 0.56;
    const x = s.pos[0] + dx * offset - c.pos[0], z = s.pos[2] + dz * offset - c.pos[2], d = hyp(x, z);
    if (d < 0.04) continue;
    const move = cast(w.ground, c.pos[0], c.pos[2], x / d, z / d, Math.min(d, 10.2 * STEP), CROOK_R, "walk");
    c.pos[0] += x / d * move;
    c.pos[2] += z / d * move;
  }
}

/** Two cookie wafers fly open around the target, then clap inward and squeeze crooks together. */
export const crumble: Power = {
  again: 2.75, over: true, reach: { range: CLAP.far, speed: CLAP.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    const [x, z] = goal ? ahead(u, goal, CLAP.speed) : [u.pos[0] + dirX(u.heading) * 3, u.pos[2] + dirZ(u.heading) * 3];
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const dx = dirX(u.heading), dz = dirZ(u.heading), dist = Math.min(CLAP.far, hyp(x - u.pos[0], z - u.pos[2]));
    const far = cast(w.ground, u.pos[0], u.pos[2], dx, dz, dist, 0.35, "ball");
    const dur = Math.max(0.22, far / CLAP.speed);
    busy(u, 0.29);
    const s = shoot(w, use, "open", [u.pos[0], 0, u.pos[2]], u.heading, CLAP.r, dur);
    s.vel[0] = dx * far / dur;
    s.vel[2] = dz * far / dur;
  },
  step(w, s) {
    if (s.act === "open") {
      const dt = Math.min(STEP, Math.max(0, s.dur - s.t + STEP));
      s.pos[0] += s.vel[0] * dt;
      s.pos[2] += s.vel[2] * dt;
      if (s.t >= s.dur) turnInto(s, "clap", CLAP.dur);
    } else if (s.act === "clap") {
      if (s.t >= CLAP.meet && !s.units) smack(w, s);
      if (s.units) squeeze(w, s);
      if (s.t >= s.dur) turnInto(s, "crumbs", CLAP.crumbs);
    } else if (s.t >= s.dur) s.act = "";
  },
};
