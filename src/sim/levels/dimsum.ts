import { STEP, type V3 } from "../../contract.ts";
import { VENTS } from "../../worlds/dimsum.ts";
import { makeDizzy } from "../crooks/state.ts";
import { clamp, hyp } from "../math.ts";
import { active, at, flatDist, isAwake, say, setAct, units, type Body, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * The three vents are there in the waves already, each with a lid that rattles. Grab takes the lid off: a puff of steam lifts everybody around it, lids too, and they come down dizzy. Then the lid falls back, and the steam gathers again.
 *
 * `state.idea.parts`: "vent-1" to "vent-3" with act ready (the lid rattles), puff 1.3 (the lid flies up, `heading` = how many it lifts), calm 7 (closed, no steam).
 * Events { type: "boss", what }: puff, lift (once for each puff that lifts somebody), ready.
 */
export const PUFF = { r: 3.6, high: 2.7 };
const TIME = { puff: 1.3, calm: 7 };

const vents = (w: World) => w.state.idea!.parts;
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });
/** Whom each vent has in the air. */
const near = (w: World, p: V3) => units(w).filter((u) => isAwake(u) && flatDist(u.pos, p) < PUFF.r);

const steam: WaveIdea = {
  start(w) {
    const x = w.state.idea?.x ?? { puffs: 0, lifted: 0 };
    w.state.idea = { x: { puffs: x.puffs, lifted: x.lifted }, parts: VENTS.map((p, i) => ({ id: `vent-${i + 1}`, pos: at(p), heading: 0, act: "ready", t: 0, dur: 0 })) };
  },
  step(w) {
    vents(w).forEach((p, i) => {
      p.t += STEP;
      if (p.act === "puff") {
        const k = clamp(p.t / p.dur, 0, 1);
        for (const u of units(w) as Body[]) {
          if (w.state.idea!.x[`up${u.id}`] !== i + 1 || u.act !== "dizzy") continue;
          // Up fast, bobbing on the steam, and down.
          u.pos[1] = Math.max(0, PUFF.high * Math.min(1, k * 4, (1 - k) * 4) + Math.sin(p.t * 9 + u.id) * 0.25) + 0.15;
        }
      }
      if (p.act === "ready" || p.t < p.dur) return;
      if (p.act === "puff") for (const id in w.state.idea!.x) if (id.startsWith("up") && w.state.idea!.x[id] === i + 1) delete w.state.idea!.x[id];
      Object.assign(p, p.act === "puff" ? { act: "calm", t: 0, dur: TIME.calm } : { act: "ready", t: 0, dur: 0 });
      if (p.act === "ready") tell(w, "ready", p.pos);
    });
  },
  grab(x, z, reach, w) {
    let best = reach, found: number | null = null;
    vents(w).forEach((p, i) => {
      const d = hyp(p.pos[0] - x, p.pos[2] - z);
      // Only while it would lift somebody: before that the lid waits.
      if (p.act !== "ready" || d >= best || near(w, p.pos).length === 0) return;
      best = d;
      found = -2 - i;
    });
    return found;
  },
  posOf: (w, id) => vents(w)[-2 - id].pos,
  pull(w, id) {
    const p = vents(w)[-2 - id], x = w.state.idea!.x;
    if (p.act !== "ready") return true;
    const all = near(w, p.pos);
    setAct(active(w), "toss", 0.3);
    for (const c of all) {
      makeDizzy(w, c);
      c.dur += TIME.puff;
      x[`up${c.id}`] = -1 - id;
    }
    x.puffs++;
    x.lifted += all.length;
    Object.assign(p, { act: "puff", t: 0, dur: TIME.puff, heading: all.length });
    tell(w, "puff", p.pos);
    if (all.length) tell(w, "lift", p.pos);
    return true;
  },
  /** The arrow goes to a vent with somebody beside it, until he has done it a few times. */
  hint(w) {
    if (w.state.idea!.x.puffs > 2) return null;
    const a = active(w).pos;
    const p = vents(w).filter((q) => q.act === "ready" && near(w, q.pos).length > 0).sort((q, r) => flatDist(q.pos, a) - flatDist(r.pos, a))[0];
    return p && flatDist(p.pos, a) < (w.state.hint === "vent" ? 11 : 8) ? { hint: "vent", at: p.pos, first: true } : null;
  },
};

/** Sneaks between the vents. Then lids, whom the steam lifts too. */
export const dimsum: LevelTable[] = [{ waves: [
  crew([7, "sneak"]),
  crew([1, "grabber"], [4, "sneak"], [2, "shield"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [1, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "shield"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
], idea: steam }];
