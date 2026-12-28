import { makeDizzy } from "../crooks/state.ts";
import { SLOT, fossilEvent, fossilGrab, fossilHint, fossils, stepFossils, useFossil, type FossilBed } from "../fossils.ts";
import { active, flatDist, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const bedOf = (w: World) => w.state.idea as FossilBed;

const dig: WaveIdea = {
  start(w, wave) {
    const g = fossils(wave + 1);
    g.x.caught = w.state.idea?.x.caught ?? 0;
    w.state.idea = g;
  },
  step(w) {
    const g = bedOf(w), i = stepFossils(w, g);
    if (i < 0) return;
    const pos = g.parts[SLOT + i].pos;
    const nearby = units(w).filter(c => isAwake(c) && flatDist(c.pos, pos) < 3.15)
      .sort((a, b) => flatDist(a.pos, pos) - flatDist(b.pos, pos)).slice(0, 2);
    for (const c of nearby) makeDizzy(w, c);
    g.x.caught += nearby.length;
    if (nearby.length) fossilEvent(w, "caught", pos);
  },
  grab(x, z, reach, w) { return fossilGrab(bedOf(w), x, z, reach); },
  posOf(w, id) { return bedOf(w).parts[-2 - id].pos; },
  pull(w, id) { return useFossil(w, bedOf(w), -2 - id); },
  hint(w) {
    const g = bedOf(w);
    if (g.x.held >= 0) return fossilHint(g, active(w).pos);
    if (g.x.caught >= 2 || w.state.phaseT < 1.5 || !units(w).some(c => isAwake(c))) return null;
    return fossilHint(g, active(w).pos);
  },
};

export const fossildig: LevelTable[] = [{ idea: dig, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
