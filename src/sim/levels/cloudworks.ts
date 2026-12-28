import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { distToLine } from "../math.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Passing the left end lights a short rainbow crossing for crooks who follow. */
const PLACES: V3[] = [[-4.5, 0, 6.25], [5.3, 0, 3.36], [-1.45, 0, -3.72], [-8.2, 0, -1.4], [8.15, 0, -4.5]];
const MANY = [2, 3, 4];
const reach = (p: V3): V3 => [p[0] + 1.69, 0.32, p[2] - 0.24];

const arcs: WaveIdea = {
  start(w, wave) {
    const a = active(w);
    const clear = (p: V3) => flatDist(a.pos, p) >= 2.74 && !units(w).some((c) => c.side === "crook" && flatDist(c.pos, p) < 2.06);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter(clear).slice(0, MANY[wave - 1]).flatMap((p, i) => [
      { id: "pad", pos: at(p), heading: 0, act: "sit", t: 0, dur: 0 },
      { id: `band${i}`, pos: reach(p), heading: 0, act: "off", t: 0, dur: 0 },
    ]) };
  },
  step(w) {
    const a = active(w), idea = w.state.idea!;
    for (let i = 0; i < idea.parts!.length; i += 2) {
      const p = idea.parts![i], band = idea.parts![i + 1];
      p.t += STEP;
      band.t += STEP;
      if (p.act !== "sit" && p.t >= p.dur) {
        Object.assign(p, { act: "sit", t: 0, dur: 0 });
        band.act = "off";
      }
      if (p.act === "sit" && w.state.phaseT > 1.1 && flatDist(a.pos, p.pos) <= 1.41) {
        Object.assign(p, { act: "armed", t: 0, dur: 2.54 });
        Object.assign(band, { act: "lit", t: 0, dur: 2.54 });
      }
      if (p.act !== "armed") continue;
      const c = units(w).find((u) => isAwake(u) && distToLine(u.pos[0], u.pos[2], p.pos[0], p.pos[2], band.pos[0], band.pos[2]) < 0.66);
      if (!c) continue;
      makeDizzy(w, c);
      idea.x.caught++;
      Object.assign(p, { act: "used", t: 0, dur: 5.62 });
      band.act = "off";
      say(w, { type: "boss", what: "caught", pos: at(c.pos), stage: 0 });
    }
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.48 || !units(w).some((c) => c.side === "crook" && c.act === "hunt")) return null;
    const a = active(w).pos;
    const p = idea.parts!.filter((q) => q.id === "pad" && q.act === "sit").sort((q, r) => flatDist(q.pos, a) - flatDist(r.pos, a))[0];
    return p ? { hint: "drizzle-wave", at: p.pos } : null;
  },
};

export const cloudworks: LevelTable[] = [{ idea: arcs, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
