import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { hyp } from "../math.ts";
import { active, at, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const PLACES: V3[] = [[-4.6, 0.15, 6], [5.2, 0.15, 3.4], [-1.2, 0.15, -3], [-8, 0.15, -1.4], [8.4, 0.15, -4.6]];
const MANY = [3, 4, 5];
const R = 1.45, SPRING = 0.52, RESET = 6.5, CALM = 1.2;

const springs: WaveIdea = {
  start(w, wave) {
    const a = active(w).pos;
    const busy = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]) < 2.5 || units(w).some((u) => u.side === "crook" && hyp(u.pos[0] - p[0], u.pos[2] - p[2]) < R + 0.65);
    w.state.idea = { x: { springs: w.state.idea?.x.springs ?? 0 }, parts: PLACES.filter((p) => !busy(p)).slice(0, MANY[wave - 1]).map((p) => ({ id: "jelly", pos: at(p), heading: 0, act: "ready", t: 0, dur: 0 })) };
  },
  step(w) {
    const idea = w.state.idea!;
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      const jumper = "jumper" + i;
      if (p.act === "spring") {
        const c = w.byId.get(idea.x[jumper]);
        if (c?.act === "dizzy" && p.t < SPRING) {
          const k = p.t / SPRING;
          c.pos[1] = 1.25 * 4 * k * (1 - k);
        }
        if (p.t >= p.dur) Object.assign(p, { act: "ready", t: 0, dur: 0 });
        return;
      }
      if (w.state.phaseT < CALM) return;
      const c = units(w).find((u) => isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < R);
      if (!c) return;
      makeDizzy(w, c);
      idea.x.springs++;
      idea.x[jumper] = c.id;
      Object.assign(p, { act: "spring", t: 0, dur: RESET });
      say(w, { type: "boss", what: "spring", pos: at(p.pos), stage: 0 });
    });
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.springs > 1 || w.state.phaseT < 1.5 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos, far = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]);
    const p = idea.parts!.filter((q) => q.act === "ready").sort((q, r) => far(q.pos) - far(r.pos))[0];
    return p ? { hint: "wobble-spring", at: p.pos } : null;
  },
};

export const jellycastle: LevelTable[] = [{ idea: springs, waves: [
  crew([1, "grabber"], [5, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [5, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [4, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
