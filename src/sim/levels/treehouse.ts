import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Brush a hollow nut and it rolls toward a crook who follows. */
const PLACES: V3[] = [[-4.62, 0, 6.4], [5.2, 0, 3.26], [-1.3, 0, -3.8], [-8.2, 0, -1.4], [8.1, 0, -4.67]];
const MANY = [2, 3, 4], SPEED = 9.5;

const acorns: WaveIdea = {
  start(w, wave) {
    const u = active(w);
    const clear = (p: V3) => flatDist(u.pos, p) >= 2.75 && !units(w).some((c) => c.side === "crook" && flatDist(c.pos, p) < 2.05);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter(clear).slice(0, MANY[wave - 1]).flatMap((p, i) => [
      { id: "pad", pos: at(p), heading: 0, act: "sit", t: 0, dur: 0 },
      { id: `nut${i % 4}`, pos: at(p), heading: 0, act: "shut", t: 0, dur: 0 },
    ]) };
  },
  step(w) {
    const a = active(w), idea = w.state.idea!;
    for (let i = 0; i < idea.parts!.length; i += 2) {
      const ring = idea.parts![i], nut = idea.parts![i + 1];
      ring.t += STEP;
      nut.t += STEP;
      if (ring.act === "used" && ring.t >= ring.dur) {
        Object.assign(ring, { act: "sit", t: 0, dur: 0 });
        Object.assign(nut, { act: "shut", pos: at(ring.pos), t: 0, dur: 0 });
      }
      if (ring.act === "sit" && w.state.phaseT > 1.1 && flatDist(a.pos, ring.pos) <= 1.38) {
        const close = units(w).find((c) => isAwake(c) && flatDist(c.pos, ring.pos) <= 4.2);
        if (close) {
          Object.assign(ring, { act: "used", t: 0, dur: 5.52 });
          Object.assign(nut, { act: "roll", t: 0, dur: 0.56, heading: headingOf(close.pos[0] - nut.pos[0], close.pos[2] - nut.pos[2]) });
        }
      }
      if (nut.act !== "roll") continue;
      const x = nut.pos[0], z = nut.pos[2];
      nut.pos[0] += dirX(nut.heading) * SPEED * STEP;
      nut.pos[2] += dirZ(nut.heading) * SPEED * STEP;
      const hit = units(w).find((c) => isAwake(c) && distToLine(c.pos[0], c.pos[2], x, z, nut.pos[0], nut.pos[2]) < 0.79);
      if (hit) {
        makeDizzy(w, hit);
        idea.x.caught++;
        nut.act = "off";
        say(w, { type: "boss", what: "caught", pos: at(nut.pos), stage: 0 });
      } else if (nut.t >= nut.dur) nut.act = "off";
    }
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5 || !units(w).some((c) => c.side === "crook" && c.act === "hunt")) return null;
    const a = active(w).pos;
    const p = idea.parts!.filter((q) => q.id === "pad" && q.act === "sit").sort((q, r) => flatDist(q.pos, a) - flatDist(r.pos, a))[0];
    return p ? { hint: "nutty-wave", at: p.pos } : null;
  },
};

export const treehouse: LevelTable[] = [{ idea: acorns, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
