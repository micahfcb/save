import { STEP, type V3 } from "../../contract.ts";
import { makeSpot, type Spot } from "../bosses/boss.ts";
import { makeDizzy } from "../crooks/state.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { BALL } from "../tuning.ts";
import { active, at, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * Little towers of three blocks stand around. Kick one and it topples away from you: every bad guy under it is dizzy. So the side you kick from counts, as with the boss.
 * `state.idea.parts`: "stack" with act stand, topple 0.45 (along `heading`; the hit is at its end), lie 1.6, away 6, rise 0.6.
 * Events { type: "boss", what }: tick (it is kicked), topple (it lands), caught (and somebody was under it), rise.
 */
export const STACK = { r: 0.62, /** So far it falls. */ long: 3.7, wide: 1.25 };
const PLACES: V3[] = [[-4.4, 0, 5], [4.8, 0, 3.4], [0.4, 0, -2.6], [-7.6, 0, -2.2], [7.8, 0, -4.4]];
const MANY = [3, 4, 5];
const TIME = { topple: 0.45, lie: 1.6, away: 6, rise: 0.6 };
const stacks = (w: World) => w.state.idea!.parts!;
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });

/** Is he where it would fall, `t` seconds from now? */
function under(p: V3, h: number, x: number, z: number, more = 0): boolean {
  const dx = x - p[0], dz = z - p[2], along = dx * dirX(h) + dz * dirZ(h);
  return along > 0.2 && along < STACK.long + 0.4 && Math.abs(dx * dirZ(h) - dz * dirX(h)) < STACK.wide + more;
}
const worth = (w: World, p: V3, h: number) => units(w).some((u) => isAwake(u) && under(p, h, u.pos[0] + u.vel[0] * TIME.topple, u.pos[2] + u.vel[2] * TIME.topple));
function topple(w: World, i: number, h: number): void {
  Object.assign(stacks(w)[i], { act: "topple", t: 0, dur: TIME.topple, heading: h });
  tell(w, "tick", stacks(w)[i].pos);
}
const some: Spot[] = [], spots = PLACES.map((_, i) => makeSpot(-2 - i));

const towers: WaveIdea = {
  start(w, wave) {
    const a = active(w).pos, busy = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]) < 2.5 || units(w).some((u) => u.side === "crook" && hyp(u.pos[0] - p[0], u.pos[2] - p[2]) < 1.2);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter((p) => !busy(p)).slice(0, MANY[wave - 1]).map((p, i) => ({ id: "stack", pos: at(p), heading: i * 0.7, act: "rise", t: 0, dur: TIME.rise })) };
  },
  step(w) {
    const idea = w.state.idea!;
    for (const p of idea.parts!) {
      p.t += STEP;
      if (p.act === "stand") {
        for (const u of units(w)) {
          const dx = u.pos[0] - p.pos[0], dz = u.pos[2] - p.pos[2], d = hyp(dx, dz), r = STACK.r + 0.4;
          if (d >= r || u.act === "flying" || u.act === "carried" || u.act === "jailed") continue;
          u.pos[0] += (d > 1e-3 ? dx / d : 1) * Math.min(r - d, 14 * STEP);
          u.pos[2] += (d > 1e-3 ? dz / d : 0) * Math.min(r - d, 14 * STEP);
        }
        continue;
      }
      if (p.t < p.dur) continue;
      if (p.act === "topple") {
        let any = false;
        for (const u of units(w)) if (isAwake(u) && under(p.pos, p.heading, u.pos[0], u.pos[2])) {
          makeDizzy(w, u);
          idea.x.caught++;
          any = true;
        }
        tell(w, any ? "caught" : "topple", [p.pos[0] + dirX(p.heading) * 2, 0, p.pos[2] + dirZ(p.heading) * 2]);
        Object.assign(p, { act: "lie", t: 0, dur: TIME.lie });
      } else if (p.act === "lie") Object.assign(p, { act: "away", t: 0, dur: TIME.away });
      else if (p.act === "away") {
        if (units(w).some((u) => hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < 1.3)) continue;
        Object.assign(p, { act: "rise", t: 0, dur: TIME.rise });
        tell(w, "rise", p.pos);
      } else Object.assign(p, { act: "stand", t: 0, dur: 0 });
    }
  },
  /** Only one that would hit somebody now. */
  spots(w) {
    const a = active(w).pos;
    some.length = 0;
    stacks(w).forEach((p, i) => {
      if (p.act === "stand" && worth(w, p.pos, headingOf(p.pos[0] - a[0], p.pos[2] - a[2]))) some.push(Object.assign(spots[i], { x: p.pos[0], z: p.pos[2], r: STACK.r }));
    });
    return some;
  },
  ball(w, x, z, tx, tz) {
    const i = stacks(w).findIndex((p) => p.act === "stand" && distToLine(p.pos[0], p.pos[2], x, z, tx, tz) < STACK.r + BALL.r);
    if (i < 0) return null;
    const from = w.byId.get(w.kick.by)?.pos ?? [x, 0, z], p = stacks(w)[i].pos;
    topple(w, i, headingOf(p[0] - from[0], p[2] - from[2]));
    return "hit";
  },
  bomb(w, x, z, r) {
    let any = false;
    stacks(w).forEach((p, i) => {
      if (p.act !== "stand" || hyp(p.pos[0] - x, p.pos[2] - z) > r + STACK.r) return;
      const a = active(w).pos;
      topple(w, i, headingOf(p.pos[0] - a[0], p.pos[2] - a[2]));
      any = true;
    });
    return any;
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5) return null;
    const a = active(w).pos, far = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]);
    const p = idea.parts!.filter((q) => q.act === "stand" && far(q.pos) < 9 && worth(w, q.pos, headingOf(q.pos[0] - a[0], q.pos[2] - a[2]))).sort((q, r) => far(q.pos) - far(r.pos))[0];
    return p ? { hint: "stack", at: p.pos } : null;
  },
};

/** A grabber from the start: he runs after the hero, and past the little towers. */
export const blocks: LevelTable[] = [{ idea: towers, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
