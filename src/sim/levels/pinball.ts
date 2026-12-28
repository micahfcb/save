import { makeDizzy } from "../crooks/state.ts";
import { FIRST, armPad, onPad, pinEvent, pinTable, releaseBall, stepTable, type PinTable } from "../flippers.ts";
import { distToLine } from "../math.ts";
import { active, at, isAwake, units, type World } from "../world.ts";
import { ICONS, PADS } from "../../worlds/pinball.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const tableOf = (w: World) => w.state.idea as PinTable;

const practice: WaveIdea = {
  start(w, wave) {
    const g = pinTable([wave - 1], wave === 3 ? 3 : 2);
    g.x.target = wave - 1;
    g.x.caught = w.state.idea?.x.caught ?? 0;
    g.x.shotHits = 0;
    releaseBall(w, g, 0, true);
    w.state.idea = g;
  },
  step(w) {
    const g = tableOf(w), p = g.parts[FIRST], a = active(w), was = at(p.pos);
    const aimed = p.act === "shot" && p.route === g.x.lit;
    armPad(w, g, g.x.lit < 0 ? -1 : onPad(g, a.pos));
    stepTable(w, g, [g.x.target]);
    if (!aimed || g.x.shotHits >= 2) return;
    const [x, , z] = was, [tx, , tz] = p.pos;
    for (const c of units(w)) {
      if (!isAwake(c) || distToLine(c.pos[0], c.pos[2], x, z, tx, tz) >= 1.65) continue;
      makeDizzy(w, c);
      g.x.shotHits++;
      g.x.caught++;
      pinEvent(w, "caught", c.pos);
      if (g.x.shotHits >= 2) break;
    }
  },
  hint(w) {
    const g = tableOf(w), i = g.x.lit;
    if (i < 0 || g.x.caught >= 2 || w.state.phaseT < 1.5 || !units(w).some(c => isAwake(c))) return null;
    return { hint: ICONS[i], at: PADS[i] };
  },
};

export const pinball: LevelTable[] = [{ idea: practice, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
