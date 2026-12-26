import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { hyp } from "../math.ts";
import { active, at, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * Cream pies lie on the floor. Heroes fly over them, but a bad guy who runs through one slips and is dizzy: whoever is hunted leads him there.
 * That is the trick of the boss: walk so that HE steps into the pie.
 *
 * `state.idea.parts`: "pie" with act sit, splat 0.6 (cream flies), none, rise 0.5 (a new one comes up). `x.splats`: so many so far.
 * Events { type: "boss", what }: splat, pie (a new one is there).
 */
const PLACES: V3[] = [[-4.6, 0, 6], [5.2, 0, 3.4], [-1.2, 0, -3], [-8, 0, -1.4], [8.4, 0, -4.6], [1.4, 0, 9.4]];
const MANY = [3, 4, 5];
const R = 1.35;
const TIME = { splat: 0.6, gone: 7, rise: 0.5, /** Nobody slips on the first look at the place. */ calm: 1.2 };

const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });

const pies: WaveIdea = {
  start(w, wave) {
    const a = active(w).pos;
    // No bad guy begins in one.
    const free = PLACES.filter((p) => hyp(p[0] - a[0], p[2] - a[2]) > 2.5 && !units(w).some((u) => u.side === "crook" && hyp(u.pos[0] - p[0], u.pos[2] - p[2]) < R + 0.8)).slice(0, MANY[wave - 1]);
    w.state.idea = { x: { splats: w.state.idea?.x.splats ?? 0 }, parts: free.map((p, i) => ({ id: "pie", pos: at(p), heading: i * 2.1, act: "sit", t: 0, dur: 0 })) };
  },
  step(w) {
    const idea = w.state.idea!;
    for (const p of idea.parts!) {
      p.t += STEP;
      if (p.act === "splat" && p.t >= p.dur) Object.assign(p, { act: "none", t: 0, dur: TIME.gone });
      else if (p.act === "none" && p.t >= p.dur) {
        Object.assign(p, { act: "rise", t: 0, dur: TIME.rise });
        tell(w, "pie", p.pos);
      } else if (p.act === "rise" && p.t >= p.dur) Object.assign(p, { act: "sit", t: 0, dur: 0 });
      if (p.act !== "sit" || w.state.phaseT < TIME.calm) continue;
      const c = units(w).find((u) => isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < R);
      if (!c) continue;
      makeDizzy(w, c);
      idea.x.splats++;
      Object.assign(p, { act: "splat", t: 0, dur: TIME.splat });
      tell(w, "splat", p.pos);
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.splats > 1 || w.state.phaseT < 1.5) return null;
    // Only when somebody could run into it.
    const a = active(w).pos;
    const hunts = units(w).some((u) => u.side === "crook" && u.act === "hunt");
    if (!hunts) return null;
    const p = idea.parts!.filter((q) => q.act === "sit").sort((q, r) => hyp(q.pos[0] - a[0], q.pos[2] - a[2]) - hyp(r.pos[0] - a[0], r.pos[2] - a[2]))[0];
    return p ? { hint: "pie", at: p.pos } : null;
  },
};

/** A grabber from the start: he runs after the hero, and through the cream. */
export const mirrors: LevelTable[] = [{ idea: pies, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
