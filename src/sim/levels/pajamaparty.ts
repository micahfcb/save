import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { hyp } from "../math.ts";
import { active, at, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * The trick of the boss, small, in the waves already. Stand-in: a bad guy who runs over a pad is dizzy. Heroes fly over it.
 * `state.idea.parts`: "pad" with act sit, used (closed for a while). Events { type: "boss", what }: caught.
 */
const PLACES: V3[] = [[-4.6, 0, 6], [5.2, 0, 3.4], [-1.2, 0, -3], [-8, 0, -1.4], [8.4, 0, -4.6]];
const MANY = [3, 4, 5];
const R = 1.35, CLOSED = 7, /** Nothing happens on the first look at the place. */ CALM = 1.2;

const cushions: WaveIdea = {
  start(w: World, wave) {
    const a = active(w).pos, busy = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]) < 2.5 || units(w).some((u) => u.side === "crook" && hyp(u.pos[0] - p[0], u.pos[2] - p[2]) < R + 0.8);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter((p) => !busy(p)).slice(0, MANY[wave - 1]).map((p) => ({ id: "nap-cushion", pos: at(p), heading: 0, act: "plump", t: 0, dur: 0 })) };
  },
  step(w) {
    const idea = w.state.idea!;
    for (const p of idea.parts!) {
      p.t += STEP;
      if (p.act === "sunk" && p.t >= p.dur) Object.assign(p, { act: "plump", t: 0, dur: 0 });
      if (p.act !== "plump" || w.state.phaseT < CALM) continue;
      const c = units(w).find((u) => isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < R);
      if (!c) continue;
      makeDizzy(w, c);
      idea.x.caught++;
      Object.assign(p, { act: "sunk", t: 0, dur: CLOSED });
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos, far = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]);
    const p = idea.parts!.filter((q) => q.act === "plump").sort((q, r) => far(q.pos) - far(r.pos))[0];
    return p ? { hint: "yawn-wave", at: p.pos } : null;
  },
};

/** A grabber from the start: he runs after the hero, and onto the nap cushions. */
export const pajamaparty: LevelTable[] = [{ idea: cushions, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
