import { STEP } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { at, isAwake, units, type Body, type World } from "../world.ts";
import { ahead, busy, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

export const BELL = { speed: 15, far: 5.8, reach: 8.6, radius: 3.6, many: 4, draw: 7.8 };
const CALL = 0.78, FADE = 0.20;

/** A crook on the other side of a solid cannot follow the sound through it. */
function way(w: World, from: Body, x: number, z: number, d: number): number {
  return d < 0.01 ? 0 : cast(w.ground, from.pos[0], from.pos[2], x / d, z / d, d, CROOK_R, "walk");
}

function gather(w: World, s: Shot): void {
  const list = units(w).flatMap((c) => {
    if (!isAwake(c)) return [];
    const x = s.pos[0] - c.pos[0], z = s.pos[2] - c.pos[2], d = hyp(x, z);
    return d < BELL.radius && way(w, c, x, z, d) >= d - 0.15 ? [{ c, d }] : [];
  }).sort((a, b) => a.d - b.d).slice(0, BELL.many);
  s.units = list.map(({ c }) => c.id);
  for (const { c } of list) makeDizzy(w, c);
  s.use.hits += list.length;
  if (list.length) landed(w, s);
}

function draw(w: World, s: Shot): void {
  for (const [i, id] of (s.units ?? []).entries()) {
    const c = w.byId.get(id);
    if (c?.act !== "dizzy") continue;
    const side = (i - ((s.units?.length ?? 1) - 1) / 2) * 0.9;
    const x = s.pos[0] + Math.cos(s.heading) * side - c.pos[0], z = s.pos[2] + Math.sin(s.heading) * side - c.pos[2];
    const d = hyp(x, z);
    if (d < 0.08) continue;
    const distance = Math.min(BELL.draw * STEP, way(w, c, x, z, d));
    c.pos[0] += x / d * distance;
    c.pos[2] += z / d * distance;
  }
}

/** The friendly rattle arcs up, rings once, and draws nearby crooks to a short row beside it. */
export const rattle: Power = {
  again: 3, over: true, reach: { range: BELL.reach, speed: BELL.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    const [x, z] = goal ? ahead(u, goal, BELL.speed) : [u.pos[0] + dirX(u.heading) * 3, u.pos[2] + dirZ(u.heading) * 3];
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const dx = dirX(u.heading), dz = dirZ(u.heading);
    const far = Math.min(BELL.far, hyp(x - u.pos[0], z - u.pos[2]));
    const free = cast(w.ground, u.pos[0], u.pos[2], dx, dz, far, 0.34, "ball");
    busy(u, 0.28);
    const shot = shoot(w, use, "out", at(u.pos), u.heading, BELL.radius, Math.max(0.15, free / BELL.speed), free);
    shot.vel[0] = dx * free / shot.dur;
    shot.vel[2] = dz * free / shot.dur;
  },
  step(w, s) {
    if (s.act === "out") {
      const step = Math.min(STEP, Math.max(0, s.dur - s.t + STEP));
      s.pos[0] += s.vel[0] * step;
      s.pos[2] += s.vel[2] * step;
      s.pos[1] = 1.45 * Math.sin(Math.PI * Math.min(1, s.t / s.dur));
      if (s.t < s.dur) return;
      s.pos[1] = 0;
      turnInto(s, "call", CALL);
      gather(w, s);
    } else if (s.act === "call") {
      draw(w, s);
      if (s.t >= s.dur) turnInto(s, "fade", FADE);
    } else if (s.t >= s.dur) s.act = "";
  },
};
