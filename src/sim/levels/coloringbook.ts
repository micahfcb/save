import { STEP, type V3 } from "../../contract.ts";
import { PAINTS, POTS, PUDDLE } from "../../worlds/coloringbook.ts";
import { makeDizzy } from "../crooks/state.ts";
import { hyp } from "../math.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * Paint, already in the waves: whoever steps into a puddle drips with paint for a while, and the bad guys he touches then are splashed, slip and are dizzy.
 * The same two steps as with Mister Blank: first into the paint, then touch.
 *
 * `state.idea.parts`: "paint-1" heart, "paint-2" star, "paint-3" drop, with act sit or dry (for a while).
 * `state.idea.x`: paint 0 to 3, by (id of the hero who has it), left (seconds), more (so many he can still splash), dyed (all so far), dips.
 * Events { type: "boss", what }, stage 0: dip, dye (`pos`), drip (the paint is gone).
 */
const DRIPS = { time: 7, many: 3, reach: 1.7 };
const DRY = 7, /** Nothing happens on the first look at the place. */ CALM = 1;

const tell = (w: World, what: string, p: V3) => say(w, { type: "boss", what, pos: at(p), stage: 0 });
const free = (w: World) => units(w).filter(isAwake);

const paint: WaveIdea = {
  start(w) {
    const old = w.state.idea?.x;
    w.state.idea = { x: { paint: 0, by: -1, left: 0, more: 0, dyed: old?.dyed ?? 0, dips: old?.dips ?? 0 }, parts: POTS.map((p, i) => ({ id: `paint-${i + 1}`, pos: at(p), heading: 0, act: "sit", t: 0, dur: 0 })) };
  },
  step(w) {
    const { x, parts } = w.state.idea!, a = active(w);
    for (const p of parts!) {
      p.t += STEP;
      if (p.act === "dry" && p.t >= p.dur) Object.assign(p, { act: "sit", t: 0, dur: 0 });
      if (p.act !== "sit" || w.state.phaseT < CALM || a.act === "squashed" || flatDist(a.pos, p.pos) > PUDDLE || (x.paint && x.by === a.id)) continue;
      Object.assign(x, { paint: Number(p.id.slice(6)), by: a.id, left: DRIPS.time, more: DRIPS.many, dips: x.dips + 1 });
      Object.assign(p, { act: "dry", t: 0, dur: DRY });
      tell(w, "dip", p.pos);
    }
    if (!x.paint) return;
    const u = w.byId.get(x.by);
    x.left -= STEP;
    if (u && u.act !== "squashed" && u.act !== "turned") for (const c of free(w)) {
      if (x.more <= 0 || hyp(c.pos[0] - u.pos[0], c.pos[2] - u.pos[2]) > DRIPS.reach) continue;
      makeDizzy(w, c);
      x.more--;
      x.dyed++;
      tell(w, "dye", c.pos);
    }
    if (x.left > 0 && x.more > 0 && u && u.act !== "squashed" && u.act !== "turned") return;
    x.paint = 0;
    if (u) tell(w, "drip", u.pos);
  },
  hint(w) {
    const { x, parts } = w.state.idea!, a = active(w).pos;
    if (x.dyed > 2 || w.state.phaseT < 1.5 || w.state.grabs === "grab") return null;
    const near = <T extends { pos: V3 }>(all: T[]): T | undefined => all.sort((p, q) => flatDist(p.pos, a) - flatDist(q.pos, a))[0];
    if (x.paint && x.by === w.state.active) {
      const c = near(free(w));
      return c ? { hint: "dye", at: c.pos } : null;
    }
    const p = near(parts!.filter((q) => q.act === "sit"));
    return p ? { hint: `wade-${PAINTS[Number(p.id.slice(6))]}`, at: p.pos } : null;
  },
};

export const coloringbook: LevelTable[] = [{ idea: paint, waves: [
  crew([5, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [2, "sneak"], [2, "dasher"]),
], gentle: [
  crew([3, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
