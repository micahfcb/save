import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, setAct, units, type World } from "../world.ts";
import { ahead, bend, busy, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const TRAIN = { speed: 14.8, far: 9.85, r: 0.82, load: 0.22, unload: 0.34, many: 3 };

function collect(w: World, s: Shot, x: number, z: number): void {
  const ids = s.units!;
  if (ids.length >= TRAIN.many) return;
  const close = units(w).filter(c => isAwake(c) &&
      distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) < s.r + CROOK_R)
    .sort((a, b) => (a.pos[0] - b.pos[0]) * dirX(s.heading) + (a.pos[2] - b.pos[2]) * dirZ(s.heading))
    .slice(0, TRAIN.many - ids.length);
  for (const c of close) {
    calm(w, c);
    setAct(c, "carried");
    c.carriedBy = s.id;
    s.met.add(c.id);
    ids.push(c.id);
  }
}

function ride(w: World, s: Shot): void {
  const dx = dirX(s.heading), dz = dirZ(s.heading);
  const k = s.act === "unload" ? Math.min(1, s.t / s.dur) : 0;
  for (const [i, id] of s.units!.entries()) {
    const c = w.byId.get(id);
    if (!c || c.carriedBy !== s.id) continue;
    const ahead = 0.79 + i * 0.76, side = (i % 2 ? -1 : 1) * k * 0.9;
    c.pos[0] = s.pos[0] - dx * ahead - dz * side;
    c.pos[1] = 0.68 * (1 - k) + Math.sin(k * Math.PI) * 0.24;
    c.pos[2] = s.pos[2] - dz * ahead + dx * side;
    c.heading = s.heading;
  }
}

function unload(w: World, s: Shot): void {
  for (const id of s.units!) {
    const c = w.byId.get(id);
    if (!c || c.carriedBy !== s.id) continue;
    c.carriedBy = undefined;
    pushOut(w.ground, c.pos, CROOK_R);
    makeDizzy(w, c);
    s.use.hits++;
  }
  if (s.use.hits) landed(w, s);
  s.act = "";
}

/** A spring engine scoops up riders, carries them a little way, then tips them out dizzy. */
export const choo: Power = {
  again: 2.78, holds: true, over: true, reach: { range: TRAIN.far - 0.75, speed: TRAIN.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, TRAIN.speed);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.28);
    const s = shoot(w, use, "roll", [u.pos[0], 0, u.pos[2]], u.heading, TRAIN.r, TRAIN.far / TRAIN.speed, TRAIN.far, goal?.id);
    s.units = [];
    s.vel[0] = dirX(s.heading) * TRAIN.speed;
    s.vel[2] = dirZ(s.heading) * TRAIN.speed;
  },
  step(w, s) {
    if (s.act === "roll") {
      bend(w, s, 0.75, TRAIN.speed);
      const [x, , z] = s.pos, dx = dirX(s.heading), dz = dirZ(s.heading);
      const max = Math.min(TRAIN.speed * STEP, s.far - s.gone), moved = cast(w.ground, x, z, dx, dz, max, TRAIN.r * 0.62, "ball");
      s.pos[0] += dx * moved;
      s.pos[2] += dz * moved;
      s.gone += moved;
      collect(w, s, x, z);
      ride(w, s);
      if (moved < max - 1e-6 || s.gone >= s.far - 1e-6) turnInto(s, "load", TRAIN.load);
    } else if (s.act === "load") {
      ride(w, s);
      if (s.t >= s.dur) turnInto(s, "unload", TRAIN.unload);
    } else {
      ride(w, s);
      if (s.t >= s.dur) unload(w, s);
    }
  },
};
