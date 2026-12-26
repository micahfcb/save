import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * Two little alarm clocks stand left and right in the waves. Whoever pulls the key of one makes it ring: all crooks near it are dizzy from the noise. That is what the boss is about later.
 * `idea.parts`: "alarm-1" and "alarm-2", act "ready", "ring" 1.2 (he hops and rings), "wind" 9 (his key turns back by itself). `idea.x.done`: how often one was pulled.
 */
export const ALARM = { r: 5.2, most: 3, ring: 1.2, wind: 9 };
const PLACES: V3[] = [[-8.6, 0, 3.4], [8.6, 0, 3.4]];
const id = (i: number) => -2 - i;
const near = (w: World, p: V3) => units(w).filter((c) => isAwake(c) && flatDist(c.pos, p) < ALARM.r);
const alarms: WaveIdea = {
  start(w, wave) {
    const done = wave > 1 ? w.state.idea?.x.done ?? 0 : 0;
    w.state.idea = { x: { done }, parts: PLACES.map((p, i) => ({ id: `alarm-${i + 1}`, pos: at(p), heading: 0, act: "ready", t: 0, dur: 0 })) };
  },
  step(w) {
    for (const p of w.state.idea?.parts ?? []) {
      p.t += STEP;
      if (p.act === "ready" || p.t < p.dur) continue;
      p.dur = p.act === "ring" ? ALARM.wind : 0;
      p.act = p.act === "ring" ? "wind" : "ready";
      p.t = 0;
    }
  },
  /** Only when the noise would reach somebody. */
  grab(x, z, reach, w) {
    const i = w.state.idea?.parts.findIndex((p) => p.act === "ready" && Math.hypot(p.pos[0] - x, p.pos[2] - z) < reach && near(w, p.pos).length > 0) ?? -1;
    return i < 0 ? null : id(i);
  },
  posOf: (w, n) => w.state.idea!.parts[-2 - n].pos,
  pull(w, n) {
    const p = w.state.idea!.parts[-2 - n];
    if (p.act !== "ready") return true;
    p.act = "ring";
    p.t = 0;
    p.dur = ALARM.ring;
    w.state.idea!.x.done++;
    say(w, { type: "boss", what: "alarm", pos: at(p.pos), stage: 0 });
    const list = near(w, p.pos).sort((a, b) => flatDist(a.pos, p.pos) - flatDist(b.pos, p.pos)).slice(0, ALARM.most);
    for (const c of list) makeDizzy(w, c);
    return true;
  },
  hint(w) {
    if (!w.state.idea || w.state.idea.x.done >= 2) return null;
    const a = active(w).pos;
    const p = w.state.idea.parts.find((q) => q.act === "ready" && flatDist(q.pos, a) < 8 && near(w, q.pos).length > 0);
    return p ? { hint: "alarm", at: p.pos } : null;
  },
};

export const clockwork: LevelTable[] = [{ idea: alarms, waves: [
  crew([3, "sneak"], [2, "grabber"]),
  crew([2, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
], gentle: [
  crew([3, "sneak"], [1, "grabber"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"]),
] }];
