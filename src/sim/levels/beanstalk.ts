import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { distToLine } from "../math.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Step through a little lace loop and it pulls taut across a following crook. */
const PLACES: V3[] = [[-4.65, 0, 6.45], [5.2, 0, 3.48], [-1.64, 0, -3.9], [-8.2, 0, -1.3], [8.1, 0, -4.55]];
const MANY = [2, 3, 4];

const laces: WaveIdea = {
  start(w, wave) {
    const a = active(w);
    const clear = (p: V3) => flatDist(a.pos, p) >= 2.7 && !units(w).some((c) => c.side === "crook" && flatDist(c.pos, p) < 2.06);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter(clear).slice(0, MANY[wave - 1]).flatMap((p) => [
      { id: "pad", pos: at(p), heading: 0, act: "sit", t: 0, dur: 0 },
      { id: "thread", pos: [p[0] - 0.92, 0.23, p[2]] as V3, heading: 0, act: "start", t: 0, dur: 0 },
      { id: "lace", pos: [p[0] + 0.92, 0.23, p[2]] as V3, heading: 0, act: "loose", t: 0, dur: 0 },
    ]) };
  },
  step(w) {
    const a = active(w), idea = w.state.idea!;
    for (let i = 0; i < idea.parts!.length; i += 3) {
      const p = idea.parts![i], from = idea.parts![i + 1], end = idea.parts![i + 2];
      p.t += STEP;
      if (p.act !== "sit" && p.t >= p.dur) {
        Object.assign(p, { act: "sit", t: 0, dur: 0 });
        end.act = "loose";
      }
      if (p.act === "sit" && w.state.phaseT > 1.1 && flatDist(a.pos, p.pos) <= 1.43) {
        Object.assign(p, { act: "armed", t: 0, dur: 2.55 });
        end.act = "tight";
      }
      if (p.act !== "armed") continue;
      const c = units(w).find((u) => isAwake(u) && distToLine(u.pos[0], u.pos[2], from.pos[0], from.pos[2], end.pos[0], end.pos[2]) < 0.58);
      if (!c) continue;
      makeDizzy(w, c);
      idea.x.caught++;
      Object.assign(p, { act: "used", t: 0, dur: 5.55 });
      end.act = "loose";
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    }
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.46 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos;
    const p = idea.parts!.filter((q) => q.id === "pad" && q.act === "sit").sort((q, r) => flatDist(q.pos, a) - flatDist(r.pos, a))[0];
    return p ? { hint: "giantfoot-wave", at: p.pos } : null;
  },
};

export const beanstalk: LevelTable[] = [{ idea: laces, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
