import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { hyp } from "../math.ts";
import { active, at, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const POSITIONS: V3[] = [[-4.6, 0.15, 6], [5.2, 0.15, 3.4], [-1.2, 0.15, -3], [-8, 0.15, -1.4], [8.4, 0.15, -4.6]];
const MANY = [3, 4, 5];
const R = 1.4, REST = 6.6, HOP = 0.38, CALM = 1.2;

/** Springy offcuts tip under running crooks, who bump up and land dizzy. */
const offcuts: WaveIdea = {
  start(w, wave) {
    const a = active(w).pos;
    const busy = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]) < 2.5 || units(w).some((u) => u.side === "crook" && hyp(u.pos[0] - p[0], u.pos[2] - p[2]) < R + 0.65);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: POSITIONS.filter((p) => !busy(p)).slice(0, MANY[wave - 1]).map((p) => ({ id: "shaving", pos: at(p), heading: 0, act: "ready", t: 0, dur: 0 })) };
  },
  step(w) {
    const idea = w.state.idea!;
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      const rider = "rider" + i;
      if (p.act === "spring") {
        const c = w.byId.get(idea.x[rider]);
        if (c?.act === "dizzy" && p.t < HOP) c.pos[1] = 0.83 * Math.sin(Math.PI * p.t / HOP);
        if (p.t >= p.dur) Object.assign(p, { act: "ready", t: 0, dur: 0 });
        return;
      }
      if (w.state.phaseT < CALM) return;
      const c = units(w).find((u) => isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < R);
      if (!c) return;
      makeDizzy(w, c);
      idea.x.caught++;
      idea.x[rider] = c.id;
      Object.assign(p, { act: "spring", t: 0, dur: REST });
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    });
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos, far = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]);
    const p = idea.parts!.filter((q) => q.act === "ready").sort((q, r) => far(q.pos) - far(r.pos))[0];
    return p ? { hint: "splinter-wave", at: p.pos } : null;
  },
};

export const sawdust: LevelTable[] = [{ idea: offcuts, waves: [
  crew([1, "grabber"], [5, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [5, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [4, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
