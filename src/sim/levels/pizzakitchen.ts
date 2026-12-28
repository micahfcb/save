import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { active, at, flatDist, isAwake, isFit, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Walking into an olive sends it rolling away from the player and into nearby crooks. */
const PLACES: V3[] = [[-5.7, 0.10, 5.4], [5.2, 0.10, 3.4], [-1.2, 0.10, -3],
  [-8, 0.10, -1.4], [8.4, 0.10, -4.6], [0, 0.10, 8.4], [-4.5, 0.10, 1.2], [3, 0.10, -6.4]];
const MANY = [3, 4, 5];
const RADIUS = 0.88, SPEED = 7.5, ROLL = 0.58, REST = 4.8;

const olives: WaveIdea = {
  start(w: World, wave) {
    const a = active(w);
    const open = PLACES.map((pos, home) => ({ pos, home })).filter(({ pos }) => flatDist(a.pos, pos) > 2.4);
    const x: Record<string, number> = { caught: w.state.idea?.x.caught ?? 0 };
    const parts = open.slice(0, MANY[wave - 1]).map(({ pos, home }, i) => {
      x["home" + i] = home;
      x["hits" + i] = 0;
      return { id: "olive", pos: at(pos), heading: 0, act: "ready", t: 0, dur: 0 };
    });
    w.state.idea = { x, parts };
  },
  step(w) {
    const idea = w.state.idea!, a = active(w);
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      if (p.act === "used" && p.t >= p.dur) {
        const home = PLACES[idea.x["home" + i]];
        if (flatDist(a.pos, home) > RADIUS + 0.24) {
          Object.assign(p, { pos: at(home), act: "ready", t: 0, dur: 0 });
        }
        return;
      }
      if (p.act === "ready" && w.state.phaseT > 1.15 && isFit(a) && flatDist(a.pos, p.pos) < RADIUS + 0.18) {
        const dx = p.pos[0] - a.pos[0], dz = p.pos[2] - a.pos[2];
        p.heading = Math.hypot(dx, dz) > 0.08 ? headingOf(dx, dz) : a.heading;
        idea.x["hits" + i] = 0;
        Object.assign(p, { act: "roll", t: 0, dur: ROLL });
        say(w, { type: "boss", what: "olive", pos: at(p.pos), stage: 0 });
      }
      if (p.act !== "roll") return;
      const dx = dirX(p.heading), dz = dirZ(p.heading), [x, , z] = p.pos;
      const move = cast(w.ground, x, z, dx, dz, SPEED * STEP, 0.48, "ball");
      p.pos = [x + dx * move, 0.10, z + dz * move];
      const hit = units(w).find((u) => isAwake(u) && distToLine(u.pos[0], u.pos[2], x, z, p.pos[0], p.pos[2]) < RADIUS);
      if (hit && idea.x["hits" + i] < 2) {
        makeDizzy(w, hit);
        idea.x.caught++;
        idea.x["hits" + i]++;
        say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
      }
      if (p.t >= p.dur || move < SPEED * STEP - 0.01) Object.assign(p, { act: "used", t: 0, dur: REST });
    });
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5) return null;
    const a = active(w);
    const ready = idea.parts!.filter((p) => p.act === "ready").sort((p, q) => flatDist(a.pos, p.pos) - flatDist(a.pos, q.pos));
    return ready[0] ? { hint: "pizza-wave", at: ready[0].pos } : null;
  },
};

export const pizzakitchen: LevelTable[] = [{ idea: olives, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
