/** A swept loop cinches one crook, draws him in and slips off onto the floor. */
import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { clamp, dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { at, isAwake, setAct, units, type Body, type World } from "../world.ts";
import { ahead, bend, busy, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const FAR = 8.8, OUT = 22, BACK = 15, LOOP = 0.82, PULL = 0.48, BURST = 0.25, STOP = 1.85;

function castLoop(w: World, s: Shot): void {
  bend(w, s, 3, OUT);
  const dx = dirX(s.heading), dz = dirZ(s.heading), [x, , z] = s.pos;
  const travel = Math.min(s.far - s.gone, OUT * STEP);
  const moved = cast(w.ground, x, z, dx, dz, Math.max(0, travel), 0.36, "ball");
  let first: Body | undefined;
  let front = Infinity;
  for (const c of units(w)) {
    if (!isAwake(c)) continue;
    const along = clamp((c.pos[0] - x) * dx + (c.pos[2] - z) * dz, 0, moved);
    const ox = x + dx * along, oz = z + dz * along;
    const gapX = c.pos[0] - ox, gapZ = c.pos[2] - oz, distance = hyp(gapX, gapZ);
    if (along >= front || distance > s.r + CROOK_R) continue;
    if (distance > 0.08 && cast(w.ground, ox, oz, gapX / distance, gapZ / distance, distance, 0.25, "ball") < distance - 0.08) continue;
    first = c;
    front = along;
  }
  if (first) {
    calm(w, first);
    setAct(first, "carried");
    s.units = [first.id];
    s.pos = at(first.pos);
    s.use.hits++;
    landed(w, s);
    turnInto(s, "pull", PULL);
    return;
  }
  s.pos[0] += dx * moved;
  s.pos[2] += dz * moved;
  s.gone += moved;
  if (moved < travel - 0.01 || s.t >= s.dur || s.gone >= s.far - 1e-6) turnInto(s, "burst", BURST);
}

function pull(w: World, s: Shot): void {
  const c = w.byId.get(s.units?.[0] ?? -1), u = w.byId.get(s.by);
  if (!c || c.act !== "carried") {
    turnInto(s, "burst", BURST);
    return;
  }
  if (u) {
    const dx = u.pos[0] - c.pos[0], dz = u.pos[2] - c.pos[2], d = hyp(dx, dz);
    if (d > STOP) {
      const step = cast(w.ground, c.pos[0], c.pos[2], dx / d, dz / d, Math.min(d - STOP, BACK * STEP), CROOK_R, "walk");
      c.pos[0] += dx / d * step;
      c.pos[2] += dz / d * step;
      c.heading = headingOf(dx, dz);
    }
  }
  c.pos[1] = 0.3 * Math.sin(Math.PI * Math.min(1, s.t / s.dur));
  s.pos = at(c.pos);
  if (s.t < s.dur) return;
  s.pos[1] = c.pos[1] = 0;
  makeDizzy(w, c);
  turnInto(s, "burst", BURST);
}

export const oldbubbles: Power = {
  again: 2.45, over: true, tied: true, holds: true, reach: { range: 8.2, speed: OUT, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, OUT);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.28);
    const s = shoot(w, use, "cast", [u.pos[0], 0, u.pos[2]], u.heading, LOOP, FAR / OUT, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * OUT;
    s.vel[2] = dirZ(u.heading) * OUT;
  },
  step(w, s) {
    if (s.act === "cast") castLoop(w, s);
    else if (s.act === "pull") pull(w, s);
    else if (s.t >= s.dur) s.act = "";
  },
};
