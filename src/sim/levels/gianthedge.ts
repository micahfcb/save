import type { V3 } from "../../contract.ts";
import { FLOWERS, SPRING } from "../../worlds/gianthedge.ts";
import { makeDizzy } from "../crooks/state.ts";
import { CAN, DROPS, SNAIL, blocked, garden, grabGarden, grow, snailBall, snailBomb, snailSpots, startSnail, stepGarden, stepSnail, useGarden, weedEvent, type Garden } from "../weed.ts";
import { active, flatDist, isAwake, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const [x, , z] = FLOWERS[0];
const HOME: V3 = [x - 0.5, 0, z + 3.55];
const bedOf = (w: World) => w.state.idea as Garden;

const seedlings: WaveIdea = {
  start(w) {
    const bed = garden(true);
    bed.x.caught = w.state.idea?.x.caught ?? 0;
    startSnail(bed, HOME, 1.8);
    w.state.idea = bed;
  },
  step(w) {
    const bed = bedOf(w), watered = stepGarden(w, bed), flower = bed.parts[0];
    if (watered === 0) {
      const radius = bed.x.left === DROPS ? 3.9 : 2.8;
      const close = units(w).filter((c) => isAwake(c) && flatDist(c.pos, flower.pos) < radius)
        .sort((a, b) => flatDist(a.pos, flower.pos) - flatDist(b.pos, flower.pos)).slice(0, 2);
      for (const c of close) makeDizzy(w, c);
      bed.x.caught += close.length;
      if (close.length) weedEvent(w, "caught", flower.pos);
    }
    if (flower.act === "bloom" && flower.t >= 5.4) grow(bed, 0, 0);
    bed.x.need = bed.x.left === DROPS ? -1 : 0;
    stepSnail(w, bed, bed.x.need, HOME, 1.25, 1);
  },
  grab(x, z, reach, w) { return grabGarden(bedOf(w), x, z, reach); },
  posOf(w, id) { return bedOf(w).parts[-2 - id].pos; },
  pull(w, id) { return useGarden(w, bedOf(w), id); },
  spots(w) { return snailSpots(bedOf(w)); },
  ball(w, x, z, tx, tz) { return snailBall(w, bedOf(w), x, z, tx, tz); },
  bomb(w, x, z, r) { return snailBomb(w, bedOf(w), x, z, r); },
  hint(w) {
    const bed = bedOf(w), a = active(w).pos, flower = bed.parts[0].pos;
    if (bed.x.caught >= 2 || w.state.phaseT < 1.5 || bed.x.need < 0 || bed.parts[CAN].act !== "held") return null;
    if (bed.x.water <= 0) return { hint: "fill", at: SPRING };
    if (flatDist(a, flower) < 4 && blocked(bed, 0, a[0], a[2])) return { hint: "shoo", at: bed.parts[SNAIL].pos };
    if (units(w).some((u) => isAwake(u) && flatDist(u.pos, flower) < 5.5)) return { hint: "water", at: flower };
    return null;
  },
};

export const gianthedge: LevelTable[] = [{ idea: seedlings, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
