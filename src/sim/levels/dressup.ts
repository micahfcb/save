import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const PLACES: { id: string; pos: V3 }[] = [
  { id: "cape", pos: [-4.6, 0, 7.6] }, { id: "hat", pos: [5.2, 0, 4.6] },
  { id: "specs", pos: [-2.2, 0, -3.5] }, { id: "cape", pos: [-8, 0, -1.4] }, { id: "hat", pos: [8.4, 0, -4.6] },
  { id: "specs", pos: [-6.3, 0, 1.9] }, { id: "cape", pos: [0, 0, 8.5] }, { id: "hat", pos: [5.6, 0, -6.8] },
];
const MANY = [3, 4, 5];
const RADIUS = 1.4, CALM = 1.2, COOLDOWN = 6.5;

const costumes: WaveIdea = {
  start(w: World, wave) {
    const a = active(w).pos;
    const busy = (p: V3) => flatDist(p, a) < 2.5 || units(w).some((u) => u.side === "crook" && flatDist(u.pos, p) < RADIUS + 0.8);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter(({ pos }) => !busy(pos)).slice(0, MANY[wave - 1])
      .map(({ id, pos }) => ({ id, pos: at(pos), heading: 0, act: "ready", t: 0, dur: 0 })) };
  },
  step(w) {
    const idea = w.state.idea!;
    for (const p of idea.parts!) {
      p.t += STEP;
      if (p.act === "used" && p.t >= p.dur) Object.assign(p, { act: "ready", t: 0, dur: 0 });
      if (p.act !== "ready" || w.state.phaseT < CALM) continue;
      const c = units(w).find((u) => isAwake(u) && flatDist(u.pos, p.pos) < RADIUS);
      if (!c) continue;
      makeDizzy(w, c);
      idea.x.caught++;
      Object.assign(p, { act: "used", t: 0, dur: COOLDOWN });
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos;
    const p = idea.parts!.filter((q) => q.act === "ready").sort((p, q) => flatDist(p.pos, a) - flatDist(q.pos, a))[0];
    return p ? { hint: "mask-wave", at: p.pos } : null;
  },
};

export const dressup: LevelTable[] = [{ idea: costumes, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
