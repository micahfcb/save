import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { slide, SLIDE_TIME } from "../ice-slide.ts";
import { headingOf, hyp } from "../math.ts";
import { active, at, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const PATCHES: V3[] = [[-4.6, 0, 6], [5.2, 0, 3.4], [-1.2, 0, -3], [-8, 0, -1.4], [8.4, 0, -4.6], [0.6, 0, 6.2]];
const MANY = [3, 4, 5];
const R = 1.5, TRACKS = 6.5, CALM = 1.2;

/** The crook runs across a patch, skids in the direction he was going, then sits dazed. */
const ice: WaveIdea = {
  start(w, wave) {
    const a = active(w).pos;
    const busy = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]) < 2.5 || units(w).some((u) => u.side === "crook" && hyp(u.pos[0] - p[0], u.pos[2] - p[2]) < R + 0.5);
    w.state.idea = { x: { slides: w.state.idea?.x.slides ?? 0 }, parts: PATCHES.filter((p) => !busy(p)).slice(0, MANY[wave - 1]).map((p) => ({ id: "ice", pos: at(p), heading: 0, act: "slick", t: 0, dur: 0 })) };
  },
  step(w) {
    const idea = w.state.idea!;
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      const skater = "skater" + i;
      if (p.act === "tracked") {
        const c = w.byId.get(idea.x[skater]);
        if (c && p.t < SLIDE_TIME) slide(w, c, p.heading, p.t);
        if (p.t >= p.dur) Object.assign(p, { act: "slick", t: 0, dur: 0 });
        return;
      }
      if (w.state.phaseT < CALM) return;
      const c = units(w).find((u) => isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < R);
      if (!c) return;
      const moving = hyp(c.mind.vx, c.mind.vz) > 0.3;
      const h = moving ? headingOf(c.mind.vx, c.mind.vz) : c.heading;
      makeDizzy(w, c);
      idea.x.slides++;
      idea.x[skater] = c.id;
      Object.assign(p, { act: "tracked", t: 0, dur: TRACKS, heading: h });
      say(w, { type: "boss", what: "slide", pos: at(p.pos), stage: 0 });
    });
  },
  hint(w: World) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.slides > 1 || w.state.phaseT < 1.5 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos, distance = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]);
    const p = idea.parts!.filter((q) => q.act === "slick").sort((q, r) => distance(q.pos) - distance(r.pos))[0];
    return p ? { hint: "mirror-ice", at: p.pos } : null;
  },
};

export const sundae: LevelTable[] = [{ idea: ice, waves: [
  crew([2, "grabber"], [5, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [5, "sneak"], [3, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [4, "sneak"], [3, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
