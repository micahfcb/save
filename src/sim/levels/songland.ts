import { STEP } from "../../contract.ts";
import { CORNERS, PADS, PAD_R } from "../../worlds/songland.ts";
import { makeDizzy } from "../crooks/state.ts";
import { hyp } from "../math.ts";
import { active, at, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * The drum pads in the waves: a played hero who runs onto one plays its tone, and every crook near it has to dance until he is dizzy. Then the pad rests.
 * `idea.parts` are the four pads, as at the boss (bosses/lacabaca.ts): act "rest" or "good" (it sounds). `idea.x.left0` to `left3`: 0 to 1, how far each has rested. `used`: somebody has played one.
 */
export const DRUM = { ring: 4.3, sound: 0.7, again: 7 };
const drums: WaveIdea = {
  start(w) {
    w.state.idea = { x: { used: 0, left0: 1, left1: 1, left2: 1, left3: 1 }, parts: PADS.map((id, i) => ({ id, pos: at(CORNERS[i]), heading: 0, act: "rest", t: 0, dur: 0 })) };
  },
  step(w) {
    const { x, parts } = w.state.idea!;
    const a = active(w);
    parts.forEach((p, i) => {
      p.t += STEP;
      if (p.act === "good" && p.t >= p.dur) p.act = "rest";
      x[`left${i}`] = Math.min(1, x[`left${i}`] + STEP / DRUM.again);
      if (x[`left${i}`] < 1 || a.act === "squashed" || hyp(p.pos[0] - a.pos[0], p.pos[2] - a.pos[2]) >= PAD_R) return;
      x[`left${i}`] = p.t = 0;
      p.act = "good";
      x.used = 1;
      p.dur = DRUM.sound;
      say(w, { type: "boss", what: "tone", pos: at(p.pos), stage: 0 });
      for (const u of units(w)) if (isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < DRUM.ring) makeDizzy(w, u);
    });
  },
  /** In the first wave, until he has played one: the pad that a crook is near. */
  hint(w) {
    const { x, parts } = w.state.idea!;
    if (w.state.wave !== 1 || x.used || w.state.phaseT < 5) return null;
    const p = parts.find((q) => units(w).some((u) => isAwake(u) && hyp(u.pos[0] - q.pos[0], u.pos[2] - q.pos[2]) < DRUM.ring));
    return p ? { hint: p.id, at: p.pos } : null;
  },
};

/** Sneaks first, who run past the drum pads: a hero who runs over one makes everybody round it dance. */
export const songland: LevelTable[] = [{ idea: drums, waves: [
  crew([5, "sneak"]),
  crew([2, "grabber"], [2, "sneak"], [2, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [3, "sneak"], [1, "dasher"], [1, "grabber"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
] }];
