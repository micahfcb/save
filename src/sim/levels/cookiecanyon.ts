import { STEP } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { BRACE, FINISH, LEFT, RIGHT, TWIST, cookieEvent, cookieRig, mark, stepParts, stepRig, type CookieRig } from "../twist.ts";
import { flatDist, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const rigOf = (w: World) => w.state.idea as CookieRig;
const REST = 5.2;

const cookies: WaveIdea = {
  start(w, wave) {
    const rig = cookieRig(wave, true);
    rig.x.caught = w.state.idea?.x.caught ?? 0;
    rig.x.rest = 0;
    w.state.idea = rig;
  },
  step(w) {
    const rig = rigOf(w);
    stepParts(rig);
    if (rig.x.done) {
      rig.x.rest += STEP;
      rig.x.split = Math.min(1, rig.x.rest / 0.62) * 1.16;
      rig.parts[LEFT].pos[0] = -0.62 - rig.x.split;
      rig.parts[RIGHT].pos[0] = 0.62 + rig.x.split;
      mark(rig.parts[LEFT], "split");
      mark(rig.parts[RIGHT], "split");
      if (rig.x.rest >= REST) cookies.start(w, w.state.wave);
      return;
    }
    if (!stepRig(w, rig, { practice: true })) return;
    const pos = rig.parts[TWIST].pos;
    const close = units(w).filter(c => isAwake(c) && flatDist(c.pos, pos) < 3.75)
      .sort((a, b) => flatDist(a.pos, pos) - flatDist(b.pos, pos)).slice(0, 2);
    for (const c of close) makeDizzy(w, c);
    rig.x.caught += close.length;
    if (close.length) cookieEvent(w, "caught", pos);
  },
  hint(w) {
    const g = rigOf(w);
    if (g.x.caught >= 2 || g.x.done || w.state.phaseT < 1.5 || !units(w).some(c => isAwake(c))) return null;
    if (!g.x.armed) return { hint: "brace", at: g.parts[BRACE].pos };
    return g.x.grip >= 0 ? { hint: "turn", at: g.parts[FINISH].pos } : { hint: "twist", at: g.parts[TWIST].pos };
  },
};

export const cookiecanyon: LevelTable[] = [{ idea: cookies, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
