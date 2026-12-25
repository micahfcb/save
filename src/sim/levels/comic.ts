import type { LevelTable } from "./index.ts";
import { crew } from "./crew.ts";

/** Runners first: they show what a shut door is good for. */
export const comic: [LevelTable, LevelTable, LevelTable] = [
  { waves: [crew([3, "dasher"], [1, "sneak"]), crew([1, "grabber"], [2, "sneak"], [2, "dasher"], [1, "grabber"]), crew([1, "grabber"], [2, "shield"], [2, "dasher"], [1, "sneak"], [2, "grabber"])] },
  { waves: [crew([1, "grabber"], [2, "sneak"], [3, "dasher"]), crew([2, "grabber"], [2, "shield"], [2, "sneak"], [2, "dasher"]), crew([3, "grabber"], [2, "shield"], [1, "sneak"], [3, "dasher"])] },
  { waves: [crew([2, "grabber"], [1, "shield"], [2, "sneak"], [3, "dasher"]), crew([3, "grabber"], [2, "shield"], [2, "sneak"], [2, "dasher"]), crew([4, "grabber"], [2, "shield"], [1, "sneak"], [3, "dasher"])] },
];
