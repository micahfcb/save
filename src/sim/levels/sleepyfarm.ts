import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { active, at, flatDist, isAwake, isFit, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** A nearby sheep runs away from the child and can jostle a crook in its path. */
const HOMES: V3[] = [[-4.8, 0.12, 6.4], [4.5, 0.12, 3.9]];
const TROT = 0.65, SPEED = 7.2, REST = 5.3;

const flock: WaveIdea = {
  start(w: World, wave) {
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 },
      parts: HOMES.slice(0, wave === 1 ? 1 : 2).map((p) => ({ id: "sheep", pos: at(p), heading: 0, act: "graze", t: 0, dur: 0 })) };
  },
  step(w) {
    const a = active(w), idea = w.state.idea!;
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      if (p.act === "spent" && p.t >= p.dur && flatDist(HOMES[i], a.pos) > 2.05) {
        Object.assign(p, { pos: at(HOMES[i]), act: "graze", t: 0, dur: 0 });
      }
      if (p.act === "graze" && w.state.phaseT > 1.15 && w.stick === null && isFit(a) &&
          a.carries === undefined && hyp(a.mind.vx, a.mind.vz) < 0.72 && flatDist(a.pos, p.pos) < 1.86) {
        p.heading = flatDist(a.pos, p.pos) > 0.08 ? headingOf(p.pos[0] - a.pos[0], p.pos[2] - a.pos[2]) : a.heading;
        Object.assign(p, { act: "trot", t: 0, dur: TROT });
        say(w, { type: "boss", what: "herd", pos: at(p.pos), stage: 0 });
      }
      if (p.act !== "trot") return;
      const [x, , z] = p.pos, dx = dirX(p.heading), dz = dirZ(p.heading);
      const d = cast(w.ground, x, z, dx, dz, SPEED * STEP, 0.46, "walk");
      p.pos = [x + dx * d, 0.12 + 0.14 * Math.abs(Math.sin(p.t * 22)), z + dz * d];
      const c = units(w).find((u) => isAwake(u) && distToLine(u.pos[0], u.pos[2], x, z, p.pos[0], p.pos[2]) < 0.94);
      if (c) {
        makeDizzy(w, c);
        idea.x.caught++;
        say(w, { type: "boss", what: "caught", pos: at(c.pos), stage: 0 });
      }
      if (c || p.t >= p.dur || d < SPEED * STEP - 0.01) {
        p.pos[1] = 0.12;
        Object.assign(p, { act: "spent", t: 0, dur: REST });
      }
    });
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5) return null;
    const p = idea.parts!.find((part) => part.act === "graze");
    return p ? { hint: "cockle-wave", at: p.pos } : null;
  },
};

export const sleepyfarm: LevelTable[] = [{ idea: flock, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
