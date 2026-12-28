import { makeDizzy } from "../crooks/state.ts";
import { FULL_ROW, SHORT_ROW, airportEvent, grabLamp, runway, stepLights, switchLamp, type Lights } from "../runway.ts";
import { flatDist, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const lightOf = (w: World) => w.state.idea as Lights;
const ROWS = [[2, 3], SHORT_ROW, FULL_ROW];
const R = 2.65;

const lamps: WaveIdea = {
  start(w, wave) {
    const row = runway(ROWS[wave - 1], wave === 3);
    row.x.caught = w.state.idea?.x.caught ?? 0;
    w.state.idea = row;
  },
  step(w) { stepLights(lightOf(w)); },
  grab(x, z, reach, w) { return grabLamp(lightOf(w), x, z, reach); },
  posOf(w, id) { return lightOf(w).parts[-2 - id].pos; },
  pull(w, id) {
    const row = lightOf(w), i = -2 - id, next = row.x.next === i;
    if (!switchLamp(w, row, i)) return false;
    if (!next) return true;
    const pos = row.parts[i].pos;
    const radius = row.x.next < 0 ? 3.65 : R;
    const close = units(w).filter(c => isAwake(c) && flatDist(c.pos, pos) < radius)
      .sort((a, b) => flatDist(a.pos, pos) - flatDist(b.pos, pos)).slice(0, row.x.next < 0 ? 2 : 1);
    for (const c of close) makeDizzy(w, c);
    row.x.caught += close.length;
    if (close.length) airportEvent(w, "caught", pos);
    return true;
  },
  hint(w) {
    const row = lightOf(w), i = row.x.next;
    if (i < 0 || row.x.caught >= 2 || w.state.phaseT < 1.5) return null;
    const pos = row.parts[i].pos;
    if (!units(w).some(c => isAwake(c) && flatDist(c.pos, pos) < 5)) return null;
    return { hint: "lamp", at: pos };
  },
};

export const cloudport: LevelTable[] = [{ idea: lamps, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
