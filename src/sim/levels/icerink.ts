import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine } from "../math.ts";
import { active, at, flatDist, isAwake, isFit, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Small cubes give the child somewhere to try the move before entering the main rink. */
const PLACES: V3[] = [[-4.8, 0, 6.4], [5.3, 0, 4.7], [-1, 0, -3.8], [-8, 0, -1.4],
  [8.4, 0, -4.6], [0, 0, 8.4], [-4.5, 0, 1.2], [3, 0, -6.4]];
const MANY = [3, 4, 5];
const SPEED = 8.4, SLIDE = 0.72, REST = 5, HIT_RADIUS = 1.13;

const cubes: WaveIdea = {
  start(w: World, wave) {
    const a = active(w);
    const open = PLACES.map((pos, home) => ({ pos, home })).filter(({ pos }) => flatDist(a.pos, pos) > 2.4);
    const x: Record<string, number> = { caught: w.state.idea?.x.caught ?? 0 };
    const parts = open.slice(0, MANY[wave - 1]).map(({ pos, home }, i) => {
      x["home" + i] = home;
      x["hits" + i] = 0;
      return { id: "ice-block", pos: at(pos), heading: 0, act: "ready", t: 0, dur: 0 };
    });
    w.state.idea = { x, parts };
  },
  step(w) {
    const idea = w.state.idea!, a = active(w);
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      if (p.act === "used" && p.t >= p.dur) {
        const home = PLACES[idea.x["home" + i]];
        if (flatDist(home, a.pos) > 1.8) Object.assign(p, { pos: at(home), act: "ready", t: 0, dur: 0 });
      }
      if (p.act === "ready" && w.state.phaseT > 1.2 && isFit(a) && w.stick !== null && a.carries === undefined) {
        const x = p.pos[0] - a.pos[0], z = p.pos[2] - a.pos[2];
        const side = Math.abs(x) > Math.abs(z);
        const along = side ? x : z;
        const input = side ? dirX(w.stick) : dirZ(w.stick);
        if (flatDist(p.pos, a.pos) < 1.6 && Math.abs(along) > 0.25 && input * Math.sign(along) > 0.48) {
          const heading = side ? Math.sign(along) * Math.PI / 2 : along < 0 ? 0 : Math.PI;
          idea.x["hits" + i] = 0;
          Object.assign(p, { heading, act: "slide", t: 0, dur: SLIDE });
          say(w, { type: "boss", what: "slide", pos: at(p.pos), stage: 0 });
        }
      }
      if (p.act !== "slide") return;
      const [x, , z] = p.pos, dx = dirX(p.heading), dz = dirZ(p.heading);
      const d = cast(w.ground, x, z, dx, dz, STEP * SPEED, 0.62, "ball");
      p.pos = [x + dx * d, 0, z + dz * d];
      const hit = units(w).find((u) => isAwake(u) && distToLine(u.pos[0], u.pos[2], x, z, p.pos[0], p.pos[2]) < HIT_RADIUS);
      if (hit && idea.x["hits" + i] < 2) {
        makeDizzy(w, hit);
        idea.x.caught++;
        idea.x["hits" + i]++;
        say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
      }
      if (p.t >= p.dur || d < STEP * SPEED - 0.01) Object.assign(p, { act: "used", t: 0, dur: REST });
    });
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5) return null;
    const a = active(w);
    const ready = idea.parts!.filter((p) => p.act === "ready").sort((p, q) => flatDist(a.pos, p.pos) - flatDist(a.pos, q.pos));
    return ready[0] ? { hint: "ice-wave", at: ready[0].pos } : null;
  },
};

export const icerink: LevelTable[] = [{ idea: cubes, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
