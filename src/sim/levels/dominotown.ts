import { STEP, type V3 } from "../../contract.ts";
import { DOM_FALL, domSweep } from "../bosses/dom.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const HOMES: V3[] = [[-4, 0, 7.5], [4.0, 0, 4], [-5.5, 0, -.6], [5.8, 0, -4.5]];
const SPAN = 1.32, LENGTH = 3, AGAIN = 5.0;
const chain: WaveIdea = {
  start(w, wave) {
    const homes = HOMES.slice(0, wave + 1);
    w.state.idea = {
      x: { caught: w.state.idea?.x.caught ?? 0 },
      parts: homes.flatMap(([x, , z]) => Array.from({ length: LENGTH }, (_, i) => ({
        id: i === 0 ? "start" : "tile", pos: [x, 0, z - i * SPAN] as V3, heading: 0, act: "up", t: 0, dur: 0,
      }))),
    };
  },
  step(w) {
    const idea = w.state.idea!, parts = idea.parts!, a = active(w);
    for (const p of parts) p.t += STEP;
    for (let i = 0; i < parts.length; i += LENGTH) {
      const head = parts[i];
      if (head.act === "down" && head.t >= AGAIN) {
        for (let j = i; j < i + LENGTH; j++) Object.assign(parts[j], { act: "up", t: 0, dur: 0 });
      }
      if (head.act === "up" && w.state.phaseT >= 1.2 && flatDist(a.pos, head.pos) < 1.24 && units(w).some(u => isAwake(u) && flatDist(u.pos, head.pos) < 4.65)) {
        Object.assign(head, { act: "fall", t: 0, dur: DOM_FALL });
        say(w, { type: "boss", what: "start", pos: at(head.pos), stage: 0 });
      }
      for (let j = i; j < i + LENGTH; j++) {
        const p = parts[j];
        if (p.act !== "fall") continue;
        const sweep = domSweep(p.t);
        for (const u of units(w)) {
          const along = p.pos[2] - u.pos[2];
          if (!isAwake(u) || Math.abs(u.pos[0] - p.pos[0]) > .94 || along < -.42 || along > sweep + .16) continue;
          makeDizzy(w, u);
          idea.x.caught++;
          say(w, { type: "boss", what: "caught", pos: at(u.pos), stage: 0 });
        }
        if (j + 1 < i + LENGTH && parts[j + 1].act === "up" && sweep + .185 >= SPAN) {
          Object.assign(parts[j + 1], { act: "fall", t: 0, dur: DOM_FALL });
          say(w, { type: "boss", what: "topple", pos: at(parts[j + 1].pos), stage: 0 });
        }
        if (p.t >= DOM_FALL) Object.assign(p, { act: "down", t: 0, dur: AGAIN });
      }
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 0 || w.state.phaseT < 2 || !units(w).some(u => isAwake(u) && u.act === "hunt")) return null;
    const a = active(w).pos, candidates = idea.parts!.filter(p => p.id === "start" && p.act === "up");
    candidates.sort((p, q) => flatDist(a, p.pos) - flatDist(a, q.pos));
    return candidates.length ? { hint: "dom-wave", at: candidates[0].pos } : null;
  },
};

export const dominotown: LevelTable[] = [{ idea: chain, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
