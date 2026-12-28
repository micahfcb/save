import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Step on a patch to wet it, then lead a crook onto the honey. The first wave starts with an example. */
const PLACES: V3[] = [[-4.6, 0.045, 6], [5.2, 0.045, 3.4], [-1.2, 0.045, -3], [-8, 0.045, -1.4],
  [8.4, 0.045, -4.6], [0, 0.045, 8.4], [-5.2, 0.045, 2], [4.5, 0.045, -5.4]];
const MANY = [3, 4, 5];
const RADIUS = 1.4, CALM = 1.2, WET = 5.1, CLOSED = 5.3;

const patches: WaveIdea = {
  start(w: World, wave) {
    const a = active(w).pos;
    const busy = (p: V3) => flatDist(p, a) < 2.5 || units(w).some((u) => u.side === "crook" && flatDist(u.pos, p) < RADIUS + 0.8);
    w.state.idea = {
      x: { caught: w.state.idea?.x.caught ?? 0, on: -1 },
      parts: PLACES.filter((p) => !busy(p)).slice(0, MANY[wave - 1]).map((p, i) => ({
        id: "honey-cell", pos: at(p), heading: 0, act: i === 0 && wave === 1 ? "sticky" : "ready",
        t: 0, dur: i === 0 && wave === 1 ? 9 : 0,
      })),
    };
  },
  step(w) {
    const idea = w.state.idea!, a = active(w);
    const here = idea.parts!.findIndex((p) => flatDist(a.pos, p.pos) < RADIUS);
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      if (p.act !== "ready" && p.t >= p.dur) Object.assign(p, { act: "ready", t: 0, dur: 0 });
      if (p.act === "ready" && here === i && here !== idea.x.on && a.act !== "turned" && a.act !== "squashed") {
        Object.assign(p, { act: "sticky", t: 0, dur: WET });
        say(w, { type: "boss", what: "fill", pos: at(p.pos), stage: 0 });
      }
      if (p.act !== "sticky" || w.state.phaseT < CALM) return;
      const c = units(w).find((u) => isAwake(u) && flatDist(u.pos, p.pos) < RADIUS);
      if (!c) return;
      makeDizzy(w, c);
      idea.x.caught++;
      Object.assign(p, { act: "used", t: 0, dur: CLOSED });
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    });
    idea.x.on = here;
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos;
    const choices = idea.parts!.filter((p) => p.act !== "used");
    const p = choices.sort((p, q) => flatDist(a, p.pos) - flatDist(a, q.pos))[0];
    return p ? { hint: "bee-wave", at: p.pos } : null;
  },
};

export const honeyhive: LevelTable[] = [{ idea: patches, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
