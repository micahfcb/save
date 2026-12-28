import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { active, at, isAwake, isFit, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Stand briefly on a little switch to push or pull the nearby metal crooks. */
const WAVE_PADS: V3[] = [[-4.6, 0.055, 5.75], [4.4, 0.055, 4.42]];
const PAD_R = 1.26, RANGE = 3.04, WAIT = 1.22, RECHARGE = 5.1;

const magnets: WaveIdea = {
  start(w: World) {
    w.state.idea = {
      x: { caught: w.state.idea?.x.caught ?? 0, on: -1, charge: 0, actor: active(w).id },
      parts: WAVE_PADS.map((p, i) => ({ id: i ? "pad-minus" : "pad-plus", pos: at(p), heading: 0, act: "ready", t: 0, dur: 0 })),
    };
  },
  step(w) {
    const a = active(w), idea = w.state.idea!, x = idea.x;
    if (x.actor !== a.id) {
      x.actor = a.id;
      x.on = -1;
      x.charge = 0;
    }
    const here = idea.parts!.findIndex((p) => hyp(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]) < PAD_R);
    if (here < 0) x.on = -1;
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      if (p.act === "used" && p.t >= p.dur && here !== i) Object.assign(p, { act: "ready", t: 0, dur: 0 });
      if (p.act === "ready" && here === i && x.on !== i && w.state.phaseT > 1.16 && isFit(a)
          && a.carries === undefined && w.stick === null && hyp(a.mind.vx, a.mind.vz) < 0.68) {
        x.on = i;
        x.charge = i ? -1 : 1;
        Object.assign(p, { act: "lit", t: 0, dur: WAIT });
        say(w, { type: "boss", what: "pol", pos: at(p.pos), stage: 0 });
      }
      if (p.act !== "lit") return;
      const c = units(w).find((u) => isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) <= RANGE);
      if (c) {
        const dx = c.pos[0] - p.pos[0], dz = c.pos[2] - p.pos[2], d = hyp(dx, dz);
        if (d > 0.27) {
          const sign = i ? -1 : 1;
          const shift = cast(w.ground, c.pos[0], c.pos[2], sign * dx / d, sign * dz / d, Math.min(0.96, d * 0.46), CROOK_R, "walk");
          c.pos[0] += sign * dx / d * shift;
          c.pos[2] += sign * dz / d * shift;
        }
        makeDizzy(w, c);
        x.caught++;
        say(w, { type: "boss", what: i ? "pull" : "push", pos: at(c.pos), stage: 0 });
        say(w, { type: "boss", what: "caught", pos: at(c.pos), stage: 0 });
      }
      if (c || p.t >= p.dur) Object.assign(p, { act: "used", t: 0, dur: RECHARGE });
    });
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5) return null;
    const a = active(w);
    const ready = idea.parts!.filter((p) => p.act === "ready").sort((p, q) => hyp(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]) - hyp(a.pos[0] - q.pos[0], a.pos[2] - q.pos[2]));
    return ready[0] ? { hint: "magno-wave", at: ready[0].pos } : null;
  },
};

export const magnetlab: LevelTable[] = [{ idea: magnets, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
