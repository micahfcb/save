import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, type World } from "../world.ts";
import { busy, inReach, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * A squadron of three paper planes. `plane`: it leaves his hand, each one to another side, and then seeks a bad guy of its own, in curves, around walls and over every lid. The one it reaches goes dizzy.
 * `down` 0.5: it sails to the ground, after a hit or when nobody is left. `goal` = whom it seeks, or 0.
 */
export const SQUAD = { speed: 11, many: 3, range: 11, spread: 0.85, turn: 7, again: 5.2, longest: 2.6 };
const DOWN = 0.5;
/** Whoever finds nobody for so long sails down. */
const ALONE = 0.7;

/** Whoever is not sought by another plane of the same throw, the nearest first. */
function seek(w: World, s: Shot): number {
  const taken = w.state.powers!.filter((o) => o !== s && o.by === s.by && o.act === "plane").map((o) => (o as Shot).goal);
  let best = SQUAD.range;
  let found = 0;
  for (const c of w.state.units) {
    if (c.side !== "crook" || taken.includes(c.id) || !isAwake(w.byId.get(c.id)!)) continue;
    const d = hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]);
    if (d >= best) continue;
    best = d;
    found = c.id;
  }
  return found;
}

export const glider: Power = {
  again: SQUAD.again, over: true, reach: { range: SQUAD.range, speed: SQUAD.speed, ground: false, lids: false },
  start(w, u, use, goal) {
    if (goal) u.heading = headingOf(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]);
    busy(u, 0.45);
    const list = inReach(w, u, glider, goal);
    for (let i = 0; i < SQUAD.many; i++) {
      const side = i === 0 ? 0 : i === 1 ? -1 : 1;
      const h = u.heading + side * SQUAD.spread;
      const s = shoot(w, use, "plane", [u.pos[0] + dirX(h) * 0.5, 1.3, u.pos[2] + dirZ(h) * 0.5], h, 0.6, SQUAD.longest, 0, list[i]?.id ?? 0);
      s.vel[0] = dirX(h) * SQUAD.speed;
      s.vel[2] = dirZ(h) * SQUAD.speed;
    }
  },
  step(w, s) {
    if (s.act === "down") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    let c = w.byId.get(s.goal);
    if (!c || !isAwake(c)) c = w.byId.get((s.goal = seek(w, s)));
    // The first moment it only flies out of his hand. Then it turns tighter and tighter, so that it never circles.
    if (c && s.t > 0.12) s.heading = turnTo(s.heading, headingOf(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]), (SQUAD.turn + s.t * 8) * STEP);
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    s.vel[0] = dx * SQUAD.speed;
    s.vel[2] = dz * SQUAD.speed;
    const far = SQUAD.speed * STEP;
    const go = cast(w.ground, s.pos[0], s.pos[2], dx, dz, far, 0.2, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    // Along a wall it turns away.
    if (go < far - 1e-9) s.heading += 9 * STEP;
    if (c && hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) < s.r + CROOK_R) {
      reach(w, s, c, dx, dz, true);
      landed(w, s);
      turnInto(s, "down", DOWN);
    } else if (s.t >= s.dur || !c && s.t > ALONE) turnInto(s, "down", DOWN);
  },
};
