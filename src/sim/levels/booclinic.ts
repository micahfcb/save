import type { V3 } from "../../contract.ts";
import { PLASTERS } from "../../worlds/booclinic.ts";
import { boxX, indexOfPlaster, movePlaster, onMat, returnPlaster, shapesOf, tossPlaster, what, type Clinic } from "../booboo.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, flatDist, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const REACH = 8, SPLASH = 2.4;
const clinic = (w: World) => w.state.idea as Clinic;
const intended = (box: Clinic): V3 => [box.x.whereX, 0.85, box.x.whereZ];

const bandages: WaveIdea = {
  start(w, wave) {
    const parts = shapesOf();
    if (wave === 1) parts[2].act = "hidden";
    w.state.idea = { parts, x: { ...boxX(), target: -1, whereX: 0, whereZ: 0, caught: w.state.idea?.x.caught ?? 0 } };
  },
  step(w) {
    const box = clinic(w), marked = w.byId.get(box.x.target);
    const at: V3 = marked && isAwake(marked) ? [marked.pos[0], 0.85, marked.pos[2]] : intended(box);
    if (movePlaster(w, box, at) < 0) return;
    const hit = units(w).filter((c) => isAwake(c) && flatDist(c.pos, at) < SPLASH).sort((a, b) => flatDist(a.pos, at) - flatDist(b.pos, at)).slice(0, 2);
    for (const c of hit) makeDizzy(w, c);
    box.x.caught += hit.length;
    what(w, hit.length ? "stick" : "miss", at);
    returnPlaster(box);
  },
  grab(x, z, reach, w) { return onMat(clinic(w), x, z, reach); },
  posOf(w, id) { return clinic(w).parts[indexOfPlaster(id)].pos; },
  pull(w, id) {
    const box = clinic(w), i = indexOfPlaster(id), hero = active(w);
    const nearest = units(w).filter((c) => isAwake(c) && flatDist(c.pos, hero.pos) < REACH).sort((a, b) => flatDist(a.pos, hero.pos) - flatDist(b.pos, hero.pos))[0];
    box.x.target = nearest?.id ?? -1;
    box.x.whereX = nearest?.pos[0] ?? hero.pos[0];
    box.x.whereZ = nearest?.pos[2] ?? hero.pos[2] - 2.2;
    return tossPlaster(w, box, i, intended(box));
  },
  hint(w) {
    const box = clinic(w);
    if (box.x.caught >= 2 || box.x.sent >= 0 || w.state.phaseT < 1.5) return null;
    const a = active(w).pos;
    const mats = box.parts.filter((p) => p.act === "ready" && units(w).some((c) => isAwake(c) && flatDist(c.pos, p.pos) < REACH));
    const near = mats.sort((p, q) => flatDist(a, p.pos) - flatDist(a, q.pos))[0];
    return near ? { hint: "plaster", at: PLASTERS[box.parts.indexOf(near)] } : null;
  },
};

export const booclinic: LevelTable[] = [{ idea: bandages, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
