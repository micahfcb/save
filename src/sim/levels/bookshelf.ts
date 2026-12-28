import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine } from "../math.ts";
import { active, at, flatDist, isAwake, isFit, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** One small push sends a book sliding through a wave. */
const PLACES: V3[] = [[-4.8, 0, 6.4], [5.2, 0, 3.4], [-1.2, 0, -3.54],
  [-8.1, 0, -1.4], [8.4, 0, -4.6], [0, 0, 8.4], [-4.5, 0, 1.2]];
const MANY = [3, 4, 5], SPEED = 8.6, TUMBLE = 0.56, REST = 5.2;

const books: WaveIdea = {
  start(w: World, wave) {
    const a = active(w), open = PLACES.map((pos, home) => ({ pos, home })).filter(({ pos }) => flatDist(a.pos, pos) > 2.5);
    const x: Record<string, number> = { on: -1, actor: a.id, caught: w.state.idea?.x.caught ?? 0 };
    const parts = open.slice(0, MANY[wave - 1]).map(({ pos, home }, i) => {
      x["home" + i] = home;
      return { id: "book", pos: at(pos), heading: 0, act: "ready", t: 0, dur: 0 };
    });
    w.state.idea = { x, parts };
  },
  step(w) {
    const a = active(w), idea = w.state.idea!, x = idea.x;
    if (x.actor !== a.id) {
      x.on = -1;
      x.actor = a.id;
    }
    if (w.state.phaseT > 1.16 && isFit(a) && a.carries === undefined) {
      if (x.on < 0 && w.stick === null && Math.hypot(a.mind.vx, a.mind.vz) < 0.69) {
        x.on = idea.parts!.findIndex((p) => p.act === "ready" && flatDist(a.pos, p.pos) < 1.22);
      } else if (x.on >= 0) {
        const p = idea.parts![x.on];
        if (p.act !== "ready" || flatDist(a.pos, p.pos) > 1.48) x.on = -1;
        else if (w.stick !== null) {
          Object.assign(p, { heading: w.stick, act: "tumble", t: 0, dur: TUMBLE });
          x.on = -1;
          say(w, { type: "boss", what: "slide", pos: at(p.pos), stage: 0 });
        }
      }
    } else x.on = -1;
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      if (p.act === "spent" && p.t >= p.dur) {
        const home = PLACES[x["home" + i]];
        if (flatDist(a.pos, home) > 1.6) Object.assign(p, { pos: at(home), act: "ready", t: 0, dur: 0 });
      }
      if (p.act !== "tumble") return;
      const [px, , pz] = p.pos, dx = dirX(p.heading), dz = dirZ(p.heading);
      const d = cast(w.ground, px, pz, dx, dz, SPEED * STEP, 0.53, "ball");
      p.pos = [px + dx * d, 0.23 * Math.abs(Math.sin(p.t * 21)), pz + dz * d];
      const hit = units(w).find((u) => isAwake(u) && distToLine(u.pos[0], u.pos[2], px, pz, p.pos[0], p.pos[2]) < 0.94);
      if (hit) {
        makeDizzy(w, hit);
        x.caught++;
        say(w, { type: "boss", what: "caught", pos: at(hit.pos), stage: 0 });
      }
      if (hit || p.t >= p.dur || d < SPEED * STEP - 0.01) {
        p.pos[1] = 0;
        Object.assign(p, { act: "spent", t: 0, dur: REST });
      }
    });
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5) return null;
    const a = active(w);
    const ready = idea.parts!.filter((p) => p.act === "ready").sort((p, q) => flatDist(a.pos, p.pos) - flatDist(a.pos, q.pos));
    return ready[0] ? { hint: "book-wave", at: ready[0].pos } : null;
  },
};

export const bookshelf: LevelTable[] = [{ idea: books, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
