import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { headingOf, hyp, wrap } from "../math.ts";
import { active, at, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const PLACES: V3[] = [[-4.6, 0, 6], [5.2, 0, 3.4], [-1.2, 0, -3], [-8, 0, -1.4], [8.4, 0, -4.6]];
const MANY = [3, 4, 5];
const REACH = 1.40, RESET = 6.4, WIND = 2.9;

const pinwheels: WaveIdea = {
  start(w, wave) {
    const a = active(w).pos;
    const busy = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]) < 2.5
      || units(w).some((u) => u.side === "crook" && hyp(u.pos[0] - p[0], u.pos[2] - p[2]) < REACH + 0.8);
    w.state.idea = {
      x: { caught: w.state.idea?.x.caught ?? 0 },
      parts: PLACES.filter((p) => !busy(p)).slice(0, MANY[wave - 1]).map((p, i) => ({
        id: "pad", pos: at(p), heading: i * 0.63, act: "turn", t: 0, dur: 0,
      })),
    };
  },
  step(w) {
    const idea = w.state.idea!;
    for (const p of idea.parts!) {
      p.t += STEP;
      if (p.act === "used" && p.t >= p.dur) Object.assign(p, { act: "turn", t: 0, dur: 0 });
      if (p.act !== "turn") continue;
      p.heading += WIND * STEP;
      if (w.state.phaseT < 1.32) continue;
      const c = units(w).find((u) => {
        if (!isAwake(u)) return false;
        const dx = u.pos[0] - p.pos[0], dz = u.pos[2] - p.pos[2], d = hyp(dx, dz);
        return d < REACH && (d < 0.53 || Math.abs(wrap(headingOf(dx, dz) - p.heading)) <= 0.48);
      });
      if (!c) continue;
      makeDizzy(w, c);
      idea.x.caught++;
      Object.assign(p, { act: "used", t: 0, dur: RESET });
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos, far = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]);
    const p = idea.parts!.filter((q) => q.act === "turn").sort((q, r) => far(q.pos) - far(r.pos))[0];
    return p ? { hint: "windy-wave", at: p.pos } : null;
  },
};

export const minigolf: LevelTable[] = [{ idea: pinwheels, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
