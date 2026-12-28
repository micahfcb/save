/** Hop to the target with a rocket and scatter nearby crooks with the landing puff. */
import { HOVER, STEP } from "../../contract.ts";
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { at, isAwake, isFit, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

type Rocket = Shot & { hops: { id: number; dx: number; dz: number; t: number }[] };
const FAR = 7.4, PRIME = 0.24, BOOST = 0.52, LAND = 0.44, FADE = 0.3, HOP = 0.25, RADIUS = 2.35;

function impact(s: Rocket): void {
  s.pos[1] = 0.08;
  turnInto(s, "land", LAND);
}
function scatter(w: World, s: Rocket): void {
  let hit = false;
  for (const c of units(w)) {
    if (!isAwake(c) || s.met.has(c.id)) continue;
    const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z);
    if (d > s.r + 0.44) continue;
    const dx = d > 0.18 ? x / d : dirX(s.heading), dz = d > 0.18 ? z / d : dirZ(s.heading);
    if (d > 0.18 && cast(w.ground, s.pos[0], s.pos[2], dx, dz, d, 0.24, "ball") < d - 0.05) continue;
    reach(w, s, c, 0, 0, true);
    makeStuck(w, c, HOP + 0.09);
    c.dur = Math.max(c.dur, HOP + STEP * 2);
    (s.units ??= []).push(c.id);
    s.hops.push({ id: c.id, dx, dz, t: 0 });
    hit = true;
  }
  if (hit) landed(w, s);
}
function flyingCrooks(w: World, s: Rocket): void {
  for (const h of s.hops) {
    const c = w.byId.get(h.id);
    if (c?.act !== "stuck") continue;
    h.t += STEP;
    const k = Math.min(1, h.t / HOP);
    const d = cast(w.ground, c.pos[0], c.pos[2], h.dx, h.dz, 3.4 * (1 - k) * STEP, 0.48, "walk");
    c.pos[0] += h.dx * d;
    c.pos[2] += h.dz * d;
    c.pos[1] = 1.1 * 4 * k * (1 - k);
    if (k >= 1) makeDizzy(w, c);
  }
}
function leap(w: World, s: Rocket): void {
  const u = w.byId.get(s.by);
  if (!u || !isFit(u) || u.act === "squashed" || u.carries !== undefined) {
    impact(s);
    return;
  }
  if (s.act === "prime") {
    s.pos = at(u.pos);
    s.pos[1] = 0.08;
    if (s.t < s.dur) return;
    const goal = w.byId.get(s.goal);
    if (goal && isAwake(goal)) {
      const dx = goal.pos[0] + goal.mind.vx * BOOST - u.pos[0];
      const dz = goal.pos[2] + goal.mind.vz * BOOST - u.pos[2];
      s.heading = u.heading = headingOf(dx, dz);
      s.far = Math.min(FAR, hyp(dx, dz));
    }
    u.mind.safe = Math.max(u.mind.safe, BOOST);
    turnInto(s, "boost", BOOST);
    return;
  }
  const k = Math.min(1, s.t / s.dur);
  const desired = s.far * k, dx = dirX(s.heading), dz = dirZ(s.heading);
  const d = cast(w.ground, s.pos[0], s.pos[2], dx, dz, Math.max(0, desired - s.gone), 0.56, "walk");
  s.pos[0] += dx * d;
  s.pos[2] += dz * d;
  s.pos[1] = 1.8 * 4 * k * (1 - k);
  s.gone = desired;
  u.pos[0] = s.pos[0];
  u.pos[1] = HOVER + s.pos[1];
  u.pos[2] = s.pos[2];
  u.mind.vx = u.mind.vz = 0;
  if (k >= 1) impact(s);
}

export const launchy: Power = {
  again: 2.85, over: true, reach: { range: FAR, speed: FAR / BOOST, ground: true, lids: false },
  start(w, u, use, goal) {
    let far = FAR;
    if (goal) {
      const [x, z] = ahead(u, goal, FAR / BOOST);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
      far = Math.min(FAR, hyp(x - u.pos[0], z - u.pos[2]));
    }
    busy(u, PRIME + BOOST + 0.13);
    const s = shoot(w, use, "prime", [u.pos[0], 0.08, u.pos[2]], u.heading, 0.55, PRIME, far, goal?.id) as Rocket;
    s.hops = [];
  },
  step(w, shot) {
    const s = shot as Rocket;
    if (s.act === "prime" || s.act === "boost") {
      leap(w, s);
      return;
    }
    flyingCrooks(w, s);
    if (s.act === "land") {
      const k = Math.min(1, s.t / s.dur);
      s.r = 0.55 + (RADIUS - 0.55) * k;
      scatter(w, s);
      if (k >= 1) turnInto(s, "fade", FADE);
    } else if (s.t >= s.dur) s.act = "";
  },
};
