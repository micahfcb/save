import { makeDizzy } from "../crooks/state.ts";
import { CHEST, beach, digTarget, mapHint, plot, stepBeach, treasureEvent, useMap, type Beach } from "../treasure.ts";
import { flatDist, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const mapOf = (w: World) => w.state.idea as Beach;

const practice: WaveIdea = {
  start(w, wave) {
    const g = beach(plot(w.state.setup.seed + wave * 3, 1));
    g.x.caught = w.state.idea?.x.caught ?? 0;
    w.state.idea = g;
  },
  step(w) {
    const g = mapOf(w);
    if (stepBeach(w, g) !== "found") return;
    const p = g.parts[CHEST].pos;
    const close = units(w).filter(c => isAwake(c) && flatDist(c.pos, p) < 4.6)
      .sort((a, b) => flatDist(a.pos, p) - flatDist(b.pos, p)).slice(0, 2);
    for (const c of close) makeDizzy(w, c);
    g.x.caught += close.length;
    if (close.length) treasureEvent(w, "caught", p);
  },
  grab(x, z, reach, w) { return digTarget(mapOf(w), x, z, reach); },
  posOf(w, id) { return mapOf(w).parts[-2 - id].pos; },
  pull(w, id) { return useMap(w, mapOf(w), -2 - id); },
  hint(w) {
    const g = mapOf(w);
    if (g.x.caught >= 2 || w.state.phaseT < 1.5 || !units(w).some(c => isAwake(c))) return null;
    return mapHint(g);
  },
};

export const treasurecove: LevelTable[] = [{ idea: practice, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
