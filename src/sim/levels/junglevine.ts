import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Walk near a loop of vine. It winds around a crook who follows close behind. */
const PLACES: V3[] = [[-4.3, 0, 6], [5.2, 0, 3.4], [-1.2, 0, -3.9], [-8, 0, -1.4], [8.4, 0, -4.6]];
const MANY = [2, 3, 4], LURE = 1.34, CATCH = 1.27;

const vines: WaveIdea = {
  start(w, wave) {
    const u = active(w);
    const free = (p: V3) => flatDist(u.pos, p) >= 2.8 && !units(w).some((c) => c.side === "crook" && flatDist(c.pos, p) < 2.15);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter(free).slice(0, MANY[wave - 1]).map((p) => ({ id: "vine", pos: at(p), heading: 0, act: "loose", t: 0, dur: 0 })) };
  },
  step(w) {
    const idea = w.state.idea!, a = active(w);
    for (const p of idea.parts!) {
      p.t += STEP;
      if (p.act !== "loose" && p.t >= p.dur) Object.assign(p, { act: "loose", t: 0, dur: 0 });
      if (p.act === "loose" && w.state.phaseT > 1.1 && flatDist(a.pos, p.pos) < LURE) {
        Object.assign(p, { act: "wrap", t: 0, dur: 2.65, heading: a.heading });
      }
      if (p.act !== "wrap") continue;
      const c = units(w).find((u) => isAwake(u) && flatDist(u.pos, p.pos) <= CATCH);
      if (!c) continue;
      makeDizzy(w, c);
      idea.x.caught++;
      Object.assign(p, { act: "spent", t: 0, dur: 5.56 });
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    }
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.45 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos;
    const p = idea.parts!.filter((q) => q.act === "loose").sort((q, r) => flatDist(q.pos, a) - flatDist(r.pos, a))[0];
    return p ? { hint: "sally-wave", at: p.pos } : null;
  },
};

export const junglevine: LevelTable[] = [{ idea: vines, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
