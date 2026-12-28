import { HOVER, STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, isFit, say, setAct, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** A short spring teaches the cushions before the bigger crossing. */
const PLACES: V3[] = [[-4.6, 0.16, 6], [5.2, 0.16, 3.4], [-1.2, 0.16, -3], [-8, 0.16, -1.4],
  [8.4, 0.16, -4.6], [0, 0.16, 8.2], [-4.5, 0.16, 1.2], [3, 0.16, -6.4]];
const MANY = [3, 4, 5];
const RADIUS = 1.34, HOP = 0.44, SQUASH = 0.72, SUNK = 1.08, RISE = 0.52;

const pillows: WaveIdea = {
  start(w: World, wave) {
    const a = active(w);
    const open = PLACES.filter((p) => flatDist(a.pos, p) > 2.5);
    w.state.idea = {
      x: { on: -1, who: -1, time: 0, caught: w.state.idea?.x.caught ?? 0 },
      parts: open.slice(0, MANY[wave - 1]).map((p) => ({ id: "pillow", pos: at(p), heading: 0, act: "ready", t: 0, dur: 0 })),
    };
  },
  step(w) {
    const idea = w.state.idea!, a = active(w), x = idea.x;
    if (x.who >= 0) {
      const u = w.byId.get(x.who);
      x.time += STEP;
      const k = Math.min(1, x.time / HOP);
      if (u?.act === "bounce") {
        u.pos[1] = HOVER + 0.95 * 4 * k * (1 - k);
        if (k === 1) setAct(u, "idle");
      }
      if (!u || k === 1 || u.act !== "bounce") x.who = -1;
    }
    const here = idea.parts!.findIndex((p) => flatDist(a.pos, p.pos) < RADIUS);
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      if (p.act === "ready" && here === i && here !== x.on && w.state.phaseT > 1.15 && isFit(a) && a.carries === undefined && (w.stick !== null || a.act === "move")) {
        Object.assign(p, { act: "squash", t: 0, dur: SQUASH });
        setAct(a, "bounce", HOP + 0.1);
        a.mind.safe = Math.max(a.mind.safe, HOP + 0.1);
        x.who = a.id;
        x.time = 0;
        say(w, { type: "boss", what: "hop", pos: at(p.pos), stage: 0 });
      }
      if (p.act === "squash") {
        const c = units(w).find((u) => isAwake(u) && flatDist(u.pos, p.pos) < RADIUS);
        if (c) {
          makeDizzy(w, c);
          x.caught++;
          Object.assign(p, { act: "sink", t: 0, dur: SUNK });
          say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
        } else if (p.t >= p.dur) Object.assign(p, { act: "sink", t: 0, dur: SUNK });
      } else if (p.act === "sink") {
        p.pos[1] = 0.16 - 0.48 * Math.min(1, p.t / 0.24);
        if (p.t >= p.dur) Object.assign(p, { act: "rise", t: 0, dur: RISE });
      } else if (p.act === "rise") {
        p.pos[1] = -0.32 + 0.48 * Math.min(1, p.t / p.dur);
        if (p.t >= p.dur) Object.assign(p, { act: "ready", t: 0, dur: 0 });
      }
    });
    x.on = here;
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5) return null;
    const a = active(w);
    const ready = idea.parts!.filter((p) => p.act === "ready").sort((p, q) => flatDist(a.pos, p.pos) - flatDist(a.pos, q.pos));
    return ready[0] ? { hint: "grumble-wave", at: ready[0].pos } : null;
  },
};

export const volcano: LevelTable[] = [{ idea: pillows, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
