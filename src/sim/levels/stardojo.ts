import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** A floor ring sends its folded star back toward a nearby follower. */
const PLACES: V3[] = [[-4.7, 0, 6.3], [5.3, 0, 3.3], [-1.5, 0, -3.4], [-8.0, 0, -1.45], [8.1, 0, -4.7]];
const MANY = [2, 3, 4], SPEED = 10.2;

const stars: WaveIdea = {
  start(w, wave) {
    const u = active(w);
    const clear = (p: V3) => flatDist(u.pos, p) >= 2.75 && !units(w).some((c) => c.side === "crook" && flatDist(c.pos, p) < 2.05);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter(clear).slice(0, MANY[wave - 1]).flatMap((p) => [
      { id: "pad", pos: at(p), heading: 0, act: "sit", t: 0, dur: 0 },
      { id: "star", pos: [p[0], 0.41, p[2]], heading: 0, act: "ready", t: 0, dur: 0 },
    ]) };
  },
  step(w) {
    const idea = w.state.idea!, a = active(w);
    for (let i = 0; i < idea.parts!.length; i += 2) {
      const ring = idea.parts![i], star = idea.parts![i + 1];
      ring.t += STEP;
      star.t += STEP;
      if (ring.act === "used" && ring.t >= ring.dur) {
        Object.assign(ring, { act: "sit", t: 0, dur: 0 });
        Object.assign(star, { act: "ready", pos: [ring.pos[0], 0.41, ring.pos[2]] as V3, t: 0, dur: 0 });
      }
      if (ring.act === "sit" && w.state.phaseT > 1.1 && flatDist(a.pos, ring.pos) <= 1.39) {
        const c = units(w).find((u) => isAwake(u) && flatDist(u.pos, ring.pos) <= 4.35);
        if (c) {
          Object.assign(ring, { act: "used", t: 0, dur: 5.54 });
          Object.assign(star, { act: "fly", t: 0, dur: 0.53, heading: headingOf(c.pos[0] - star.pos[0], c.pos[2] - star.pos[2]) });
        }
      }
      if (star.act !== "fly") continue;
      const x = star.pos[0], z = star.pos[2];
      star.pos[0] += dirX(star.heading) * SPEED * STEP;
      star.pos[2] += dirZ(star.heading) * SPEED * STEP;
      const touched = units(w).find((u) => isAwake(u) && distToLine(u.pos[0], u.pos[2], x, z, star.pos[0], star.pos[2]) < 0.83);
      if (touched) {
        makeDizzy(w, touched);
        idea.x.caught++;
        star.act = "off";
        say(w, { type: "boss", what: "caught", pos: at(star.pos), stage: 0 });
      } else if (star.t >= star.dur) star.act = "off";
    }
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.45 || !units(w).some((c) => c.side === "crook" && c.act === "hunt")) return null;
    const a = active(w).pos;
    const p = idea.parts!.filter((q) => q.id === "pad" && q.act === "sit").sort((q, r) => flatDist(q.pos, a) - flatDist(r.pos, a))[0];
    return p ? { hint: "shuriken-wave", at: p.pos } : null;
  },
};

export const stardojo: LevelTable[] = [{ idea: stars, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
