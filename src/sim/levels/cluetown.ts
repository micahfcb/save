import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, isFit, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Pause on a newspaper stamp to switch on its lamp for a moment. */
const PLACES: V3[] = [[-4.8, 0.043, 6.3], [5.3, 0.043, 4.4], [-1.1, 0.043, -3.75],
  [-8, 0.043, -1.4], [8.4, 0.043, -4.6], [0, 0.043, 8.4], [-4.7, 0.043, 1.2]];
const MANY = [3, 4, 5];
const RADIUS = 1.35, LIGHT = 1.55, REST = 5.1;

const stamps: WaveIdea = {
  start(w: World, wave) {
    const a = active(w);
    const open = PLACES.filter((p) => flatDist(a.pos, p) > 2.65);
    w.state.idea = { x: { on: -1, caught: w.state.idea?.x.caught ?? 0 },
      parts: open.slice(0, MANY[wave - 1]).map((p, i) => ({ id: "print", pos: at(p), heading: i * 0.55, act: "ready", t: 0, dur: 0 })) };
  },
  step(w) {
    const a = active(w), idea = w.state.idea!;
    const near = idea.parts!.findIndex((p) => flatDist(a.pos, p.pos) < RADIUS);
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      if (p.act === "spent" && p.t >= p.dur && near !== i) Object.assign(p, { act: "ready", t: 0, dur: 0 });
      if (p.act === "ready" && near === i && idea.x.on !== near && w.state.phaseT > 1.16 &&
          isFit(a) && a.carries === undefined && w.stick === null && Math.hypot(a.mind.vx, a.mind.vz) < 0.65) {
        idea.x.on = i;
        Object.assign(p, { act: "lit", t: 0, dur: LIGHT });
        say(w, { type: "boss", what: "light", pos: at(p.pos), stage: 0 });
      }
      if (p.act !== "lit") return;
      const c = units(w).find((u) => isAwake(u) && flatDist(u.pos, p.pos) < RADIUS + 0.15);
      if (c) {
        makeDizzy(w, c);
        idea.x.caught++;
        say(w, { type: "boss", what: "caught", pos: at(c.pos), stage: 0 });
      }
      if (c || p.t >= p.dur) Object.assign(p, { act: "spent", t: 0, dur: REST });
    });
    if (near < 0) idea.x.on = -1;
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.55) return null;
    const a = active(w);
    const ready = idea.parts!.filter((p) => p.act === "ready").sort((p, q) => flatDist(a.pos, p.pos) - flatDist(a.pos, q.pos));
    return ready[0] ? { hint: "sneaky-wave", at: ready[0].pos } : null;
  },
};

export const cluetown: LevelTable[] = [{ idea: stamps, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
