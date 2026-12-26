import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, hyp } from "../math.ts";
import { BALL } from "../tuning.ts";
import { isAwake, units, type Body, type World } from "../world.ts";
import { busy, inReach, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * `chain` 0.12 for each jump: a blue spark leaps from his hand to the marked one, and on to the nearest one beside him, up to four. `units` = whom it has reached, in this order, `pos` = where it is.
 * `fade` 0.4: the line goes out. A lid does not help: lightning likes metal.
 */
export const CHAIN = { many: 4, far: 7, jump: 5.2 };
const JUMP = 0.12;
const FADE = 0.4;

/** The nearest one whom it can reach from here and has not met. */
function nextOne(w: World, s: Shot): Body | undefined {
  let best = CHAIN.jump;
  let found: Body | undefined;
  for (const c of units(w)) {
    if (!isAwake(c) || s.met.has(c.id)) continue;
    const x = c.pos[0] - s.pos[0];
    const z = c.pos[2] - s.pos[2];
    const d = hyp(x, z);
    if (d < best && (d < 0.6 || cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, BALL.r, "ball") >= d - 0.01)) {
      best = d;
      found = c;
    }
  }
  return found;
}

export const zap: Power = {
  again: 3, over: true, reach: { range: CHAIN.far, speed: 30, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, 0.3);
    const first = goal ?? inReach(w, u, zap, undefined)[0];
    const s = shoot(w, use, "chain", [u.pos[0] + dirX(u.heading) * 0.5, 0, u.pos[2] + dirZ(u.heading) * 0.5], u.heading, CHAIN.jump, JUMP, CHAIN.far, first?.id ?? 0);
    s.units = [];
  },
  step(w, s) {
    if (s.t < s.dur) return;
    if (s.act === "fade") {
      s.act = "";
      return;
    }
    const marked = s.units!.length === 0 ? w.byId.get(s.goal) : undefined;
    const c = marked && isAwake(marked) ? marked : nextOne(w, s);
    if (!c || s.units!.length >= CHAIN.many) {
      turnInto(s, "fade", FADE);
      return;
    }
    s.met.add(c.id);
    s.units = [...s.units!, c.id];
    s.pos[0] = c.pos[0];
    s.pos[2] = c.pos[2];
    makeDizzy(w, c);
    s.use.hits++;
    landed(w, s);
    s.t = 0;
  },
};
