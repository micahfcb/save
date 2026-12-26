import type { LevelTable } from "./index.ts";
import { DRAINS } from "../../worlds/bathroom.ts";
import { chainAt, flush, flushPays, makeChains, stepDrains } from "../bosses/plop-drains.ts";
import { active, flatDist } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";

/** In the waves the drains get everybody who walks through them. The arrow goes to a chain when somebody is in its bowl. */
const drains: WaveIdea = {
  start(w) {
    w.state.idea = { x: { pulls: 0 }, parts: makeChains() };
  },
  step: stepDrains,
  grab: (x, z, reach, w) => chainAt(w, x, z, reach),
  posOf: (_w, id) => DRAINS[-2 - id].chain,
  pull(w, id) {
    flush(w, -2 - id);
    return true;
  },
  hint(w) {
    const a = active(w).pos;
    const i = DRAINS.findIndex((d, k) => flatDist(d.chain, a) < (w.state.hint === "chain" ? 9 : 6) && flushPays(w, k));
    return i < 0 ? null : { hint: "chain", at: DRAINS[i].chain, first: true };
  },
};

/** The drains drag everybody in: first a crowd that slips into them, then lids, which a flush does not mind. */
export const bathroom: LevelTable[] = [{ waves: [
  crew([6, "sneak"]),
  crew([1, "grabber"], [4, "sneak"], [1, "shield"], [1, "dasher"]),
  crew([1, "grabber"], [2, "shield"], [3, "sneak"], [1, "dasher"], [1, "grabber"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "shield"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
], idea: drains }];
