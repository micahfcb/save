import type { LevelTable } from "./index.ts";
import { crew } from "./crew.ts";

/** Round 1 brings one new kind at a time. Later rounds mix them. */
export const painting: [LevelTable, LevelTable, LevelTable] = [
  { waves: [crew([3, "sneak"]), crew([1, "grabber"], [2, "sneak"], [1, "dasher"], [1, "grabber"]), crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"], [2, "grabber"])] },
  { waves: [crew([1, "grabber"], [3, "sneak"], [2, "dasher"]), crew([2, "grabber"], [2, "shield"], [2, "sneak"], [1, "dasher"]), crew([3, "grabber"], [1, "shield"], [2, "sneak"], [2, "dasher"])] },
  { waves: [crew([2, "grabber"], [1, "shield"], [1, "sneak"], [2, "dasher"]), crew([3, "grabber"], [2, "shield"], [1, "sneak"], [2, "dasher"]), crew([4, "grabber"], [2, "shield"], [1, "sneak"], [1, "dasher"])] },
];
