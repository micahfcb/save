import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { distToLine } from "../math.ts";
import { active, at, flatDist, isAwake, isFit, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** A short stage cord works the same way as the longer handles between acts. */
const PLACES: V3[] = [[-4.8, 0.78, 6], [5.2, 0.78, 3.4], [-1.2, 0.78, -3],
  [-8, 0.78, -1.4], [8.4, 0.78, -4.6], [0, 0.78, 8.3], [-4.5, 0.78, 1.2], [3, 0.78, -6.4]];
const MANY = [3, 4, 5];
const PULL = 1.2, REST = 5.1;

const cords: WaveIdea = {
  start(w: World, wave) {
    const a = active(w);
    const open = PLACES.map((pos, home) => ({ pos, home })).filter(({ pos }) => flatDist(a.pos, pos) > 2.5);
    const x: Record<string, number> = { caught: w.state.idea?.x.caught ?? 0, on: -1, actor: 0 };
    const parts = open.slice(0, MANY[wave - 1]).map(({ pos, home }, i) => {
      x["home" + i] = home;
      return { id: "handle", pos: at(pos), heading: Math.PI, act: "ready", t: 0, dur: 0 };
    });
    w.state.idea = { x, parts };
  },
  step(w) {
    const idea = w.state.idea!, a = active(w);
    if (idea.x.actor !== a.id) {
      idea.x.actor = a.id;
      idea.x.on = -1;
    }
    if (w.state.phaseT > 1.18 && isFit(a) && a.carries === undefined) {
      if (idea.x.on < 0) {
        // Stopping at the grip makes the following step a pull. Running past only brushes the cord.
        if (w.stick === null && a.act !== "move" && Math.hypot(a.mind.vx, a.mind.vz) < 1) {
          idea.x.on = idea.parts!.findIndex((p) => p.act === "ready" && flatDist(p.pos, a.pos) < 1.05);
        }
      } else {
        const i = idea.x.on, p = idea.parts![i], home = PLACES[idea.x["home" + i]];
        const side = Math.abs(a.pos[0] - home[0]), stretch = a.pos[2] - home[2];
        if (side > 1.45 || stretch < -1.25 || p.act !== "ready") idea.x.on = -1;
        else if (side < 1.13 && stretch >= 1.25) {
          p.pos = [home[0], home[1], home[2] + 1.3];
          Object.assign(p, { act: "pulling", t: 0, dur: PULL });
          idea.x.on = -1;
          say(w, { type: "boss", what: "pull", pos: at(p.pos), stage: 0 });
        }
      }
    } else idea.x.on = -1;
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      const home = PLACES[idea.x["home" + i]];
      if (p.act === "used" && p.t >= p.dur && flatDist(home, a.pos) > 1.6) {
        Object.assign(p, { pos: at(home), act: "ready", t: 0, dur: 0 });
      }
      if (p.act !== "pulling") return;
      const c = units(w).find((u) => isAwake(u) && distToLine(u.pos[0], u.pos[2], home[0], home[2] - 3.6, p.pos[0], p.pos[2]) < 0.92);
      if (c) {
        makeDizzy(w, c);
        idea.x.caught++;
        say(w, { type: "boss", what: "caught", pos: at(c.pos), stage: 0 });
      }
      if (c || p.t >= p.dur) Object.assign(p, { act: "used", t: 0, dur: REST });
    });
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.45) return null;
    const a = active(w);
    if (idea.x.on >= 0) {
      const [x, y, z] = PLACES[idea.x["home" + idea.x.on]];
      return { hint: "strings-wave", at: [x, y, z + 1.6] };
    }
    const ready = idea.parts!.filter((p) => p.act === "ready").sort((p, q) => flatDist(a.pos, p.pos) - flatDist(a.pos, q.pos));
    return ready[0] ? { hint: "strings-wave", at: ready[0].pos } : null;
  },
};

export const marionettes: LevelTable[] = [{ idea: cords, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
