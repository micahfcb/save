import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf } from "../math.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const STATIONS: V3[] = [[-4.5, 0, 7], [4.5, 0, 5.5], [-6.2, 0, -.3], [6.8, 0, -2.3]];
const RANGE = 8.65, HOLD = 1.28, BACK = 4.3;
const lamps: WaveIdea = {
  start(w, wave) {
    w.state.idea = {
      x: { caught: w.state.idea?.x.caught ?? 0, station: -1 },
      parts: STATIONS.slice(0, wave + 1).map((pos, i) => ({ id: "lamp" + i, pos: at(pos), act: "ready", heading: 0, t: 0, dur: 0 })),
    };
  },
  step(w) {
    const idea = w.state.idea!, parts = idea.parts!, a = active(w);
    const idx = parts.findIndex(p => flatDist(a.pos, p.pos) <= 1.33);
    if (idx >= 0 && idx !== idea.x.station && w.state.phaseT >= 1.25) {
      const p = parts[idx];
      let near = RANGE, lead: V3 | undefined;
      for (const c of units(w)) {
        const d = flatDist(c.pos, p.pos);
        if (p.act === "ready" && isAwake(c) && d <= near) {
          near = d;
          lead = c.pos;
        }
      }
      if (lead) {
        p.heading = headingOf(lead[0] - p.pos[0], lead[2] - p.pos[2]);
        Object.assign(p, { act: "beam", t: 0, dur: RANGE });
        say(w, { type: "boss", what: "lamp", pos: at(p.pos), stage: 0 });
      }
    }
    idea.x.station = idx;
    for (const p of parts) {
      p.t += STEP;
      if (p.act === "rest" && p.t >= BACK) Object.assign(p, { act: "ready", t: 0, dur: 0 });
      if (p.act !== "beam") continue;
      if (p.t >= HOLD) {
        Object.assign(p, { act: "rest", t: 0, dur: BACK });
        continue;
      }
      if (p.t < .16) continue;
      const dx = dirX(p.heading), dz = dirZ(p.heading);
      for (const c of units(w)) {
        if (!isAwake(c)) continue;
        const x = c.pos[0] - p.pos[0], z = c.pos[2] - p.pos[2], forward = x * dx + z * dz;
        if (forward < 0 || forward > RANGE || Math.abs(x * dz - z * dx) > .27 + forward * .162) continue;
        const d = flatDist(c.pos, p.pos) || 1;
        if (cast(w.ground, p.pos[0], p.pos[2], x / d, z / d, d, .14, "ball") < d - .15) continue;
        makeDizzy(w, c);
        idea.x.caught++;
        say(w, { type: "boss", what: "caught", pos: at(c.pos), stage: 0 });
        // Let the moonlight linger briefly rather than leaving a permanent stun lane.
        p.t = Math.max(p.t, HOLD - .25);
        break;
      }
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || w.state.phaseT < 2 || idea.x.caught > 0) return null;
    const a = active(w).pos, ready = idea.parts!.filter(p => p.act === "ready" && units(w).some(c => isAwake(c) && flatDist(c.pos, p.pos) < RANGE));
    ready.sort((p, q) => flatDist(a, p.pos) - flatDist(a, q.pos));
    return ready.length ? { hint: "cammy-wave", at: ready[0].pos } : null;
  },
};

export const nightzoo: LevelTable[] = [{ idea: lamps, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
