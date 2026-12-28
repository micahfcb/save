import { STEP } from "../../contract.ts";
import { ageDots, blank, closeEnough, connect, nextDot, waveOutline } from "../bosses/inky-dots.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** A short drawing teaches the glowing dots before the fight. The spark catches nearby crooks once per wave. */
const drawing: WaveIdea = {
  start(w, wave) {
    w.state.idea = { x: { ...blank(3), flash: 0, done: w.state.idea?.x.done ?? 0 }, parts: waveOutline(wave) };
  },
  step(w) {
    const idea = w.state.idea!, { x } = idea;
    ageDots(idea);
    x.flash = Math.max(0, x.flash - STEP);
    const dot = nextDot(idea), hero = active(w);
    if (w.state.phaseT < 0.9 || hero.act === "squashed" || hero.act === "turned" || !dot || !closeEnough(hero.pos, dot) || !connect(w, idea, 0)) return;
    x.flash = 1.35;
    x.done++;
    const center = at(dot.pos);
    const guests = units(w).filter((u) => isAwake(u) && flatDist(u.pos, center) < 5.5).sort((a, b) => flatDist(a.pos, center) - flatDist(b.pos, center));
    for (const u of guests.slice(0, 4)) makeDizzy(w, u);
    say(w, { type: "boss", what: "shape", pos: center, stage: 0 });
  },
  hint(w) {
    if (w.state.phaseT < 1.2) return null;
    const idea = w.state.idea!, dot = nextDot(idea);
    return dot && !idea.x.done && flatDist(dot.pos, active(w).pos) < 9.5 ? { hint: "dot", at: dot.pos } : null;
  },
};

export const penland: LevelTable[] = [{ idea: drawing, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
