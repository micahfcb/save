import { STEP } from "../../contract.ts";
import { SCREEN_Z } from "../../worlds/shadowstage.ts";
import { makeDizzy } from "../crooks/state.ts";
import { distToLine } from "../math.ts";
import { SHADOW, canCast, castHero, focus, rail, stepTheater, theater, theaterEvent, type Theater } from "../shadows.ts";
import { active, flatDist, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const STUN = 4.95, RANGE = 6.5, COOL = 5.25;
const stageOf = (w: World) => w.state.idea as Theater;

const screen: WaveIdea = {
  start(w, wave) {
    const g = theater();
    g.x.need = STUN;
    g.x.caught = w.state.idea?.x.caught ?? 0;
    g.x.cool = 0;
    if (wave === 3) rail(g, 1);
    w.state.idea = g;
  },
  step(w) {
    const g = stageOf(w), a = active(w);
    stepTheater(g);
    if (w.state.wave === 3) rail(g, 1 + w.state.phaseT * 0.65);
    const high = castHero(g, 0, a, canCast(a) ? a.pos : null, 0);
    if (g.x.cool > 0) g.x.cool = Math.max(0, g.x.cool - STEP);
    if (high < STUN || g.x.cool > 0 || w.state.phaseT < 1.2) {
      g.x.fill = 0;
      return;
    }
    g.x.fill = Math.min(1, g.x.fill + STEP / 0.74);
    if (g.x.fill < 1) return;
    const [x, , z] = a.pos, end = Math.max(SCREEN_Z, z - RANGE);
    const k = (z - end) / (z - SCREEN_Z), toward = x + (g.parts[SHADOW].pos[0] - x) * k;
    const close = units(w).filter(c => isAwake(c) && c.pos[2] < z + 0.3 &&
      distToLine(c.pos[0], c.pos[2], x, z, toward, end) < 2.1)
      .sort((c, d) => flatDist(a.pos, c.pos) - flatDist(a.pos, d.pos)).slice(0, 2);
    if (!close.length) return;
    for (const c of close) makeDizzy(w, c);
    g.x.caught += close.length;
    g.x.cool = COOL;
    g.x.fill = 0;
    theaterEvent(w, "caught", close[0].pos);
  },
  hint(w) {
    const g = stageOf(w);
    if (g.x.caught >= 2 || g.x.cool > 0 || w.state.phaseT < 1.5 || !units(w).some(c => isAwake(c))) return null;
    return { hint: "lamp", at: focus(g.parts[0].pos) };
  },
};

export const shadowstage: LevelTable[] = [{ idea: screen, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
