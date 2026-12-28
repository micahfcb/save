import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { hyp } from "../math.ts";
import { active, at, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const PLACES: V3[] = [[-4.6, 0.14, 6], [5.2, 0.14, 3.4], [-1.2, 0.14, -3], [-8, 0.14, -1.4], [8.4, 0.14, -4.6]];
const MANY = [3, 4, 5];
const R = 1.35, SHUT = 7, HOLD = 0.42, CALM = 1.2;

/** An open pocket snags feet. Its zipper shuts, then shakes the crook out. */
const pockets: WaveIdea = {
  start(w, wave) {
    const a = active(w).pos;
    const busy = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]) < 2.5 || units(w).some((u) => u.side === "crook" && hyp(u.pos[0] - p[0], u.pos[2] - p[2]) < R + 0.65);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter((p) => !busy(p)).slice(0, MANY[wave - 1]).map((p) => ({ id: "pocket", pos: at(p), heading: 0, act: "open", t: 0, dur: 0 })) };
  },
  step(w) {
    const idea = w.state.idea!;
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      const held = "held" + i;
      if (p.act === "shut") {
        if (p.t >= HOLD && idea.x[held]) {
          const c = w.byId.get(idea.x[held]);
          if (c?.act === "stuck") makeDizzy(w, c);
          idea.x[held] = 0;
        }
        if (p.t >= p.dur) Object.assign(p, { act: "open", t: 0, dur: 0 });
        return;
      }
      if (w.state.phaseT < CALM) return;
      const c = units(w).find((u) => isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < R);
      if (!c) return;
      makeStuck(w, c, HOLD + 0.1);
      idea.x.caught++;
      idea.x[held] = c.id;
      Object.assign(p, { act: "shut", t: 0, dur: SHUT });
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    });
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos, far = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]);
    const p = idea.parts!.filter((q) => q.act === "open").sort((q, r) => far(q.pos) - far(r.pos))[0];
    return p ? { hint: "zip-wave", at: p.pos } : null;
  },
};

export const zipperland: LevelTable[] = [{ idea: pockets, waves: [
  crew([1, "grabber"], [5, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [5, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [4, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
