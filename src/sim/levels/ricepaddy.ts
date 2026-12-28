import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Brush a rice pile to spread it. A crook who follows through it gets stuck. */
const PLACES: V3[] = [[-4.35, 0, 6.1], [5.25, 0, 3.4], [-1.3, 0, -3.7], [-8.2, 0, -1.4], [8.1, 0, -4.6]];
const MANY = [2, 3, 4], TOUCH = 1.46, CAPTURE = 1.22;

const rice: WaveIdea = {
  start(w, wave) {
    const a = active(w);
    const clear = (p: V3) => flatDist(a.pos, p) >= 2.65 && !units(w).some((c) => c.side === "crook" && flatDist(c.pos, p) < 2.05);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter(clear).slice(0, MANY[wave - 1]).flatMap((p) => [
      { id: "pad", pos: at(p), heading: 0, act: "sit", t: 0, dur: 0 },
      { id: "rice", pos: at(p), heading: 0, act: "loose", t: 0, dur: 0 },
    ]) };
  },
  step(w) {
    const a = active(w), idea = w.state.idea!;
    for (let i = 0; i < idea.parts!.length; i += 2) {
      const p = idea.parts![i], grain = idea.parts![i + 1];
      p.t += STEP;
      grain.t += STEP;
      if (p.act !== "sit" && p.t >= p.dur) {
        Object.assign(p, { act: "sit", t: 0, dur: 0 });
        grain.act = "loose";
      }
      if (p.act === "sit" && w.state.phaseT > 1.1 && flatDist(a.pos, p.pos) <= TOUCH) {
        Object.assign(p, { act: "armed", t: 0, dur: 2.55 });
        grain.act = "spread";
      }
      if (p.act !== "armed") continue;
      const c = units(w).find((u) => isAwake(u) && flatDist(u.pos, p.pos) <= CAPTURE);
      if (!c) continue;
      makeDizzy(w, c);
      idea.x.caught++;
      Object.assign(p, { act: "used", t: 0, dur: 5.7 });
      grain.act = "taken";
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    }
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught >= 2 || w.state.phaseT < 1.45 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos;
    const p = idea.parts!.filter((q) => q.id === "pad" && q.act === "sit").sort((q, r) => flatDist(q.pos, a) - flatDist(r.pos, a))[0];
    return p ? { hint: "grain-wave", at: p.pos } : null;
  },
};

export const ricepaddy: LevelTable[] = [{ idea: rice, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
