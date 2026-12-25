import type { LevelTable } from "./index.ts";
import { crew } from "./crew.ts";

/** Sneaks hide behind the stands and grabbers jump at them, so it matters which stand is up. */
export const popup: [LevelTable, LevelTable, LevelTable] = [
  { waves: [crew([1, "grabber"], [3, "sneak"]), crew([1, "grabber"], [2, "sneak"], [1, "shield"], [1, "dasher"], [1, "grabber"]), crew([1, "grabber"], [2, "shield"], [2, "sneak"], [1, "dasher"], [2, "grabber"])] },
  { waves: [crew([2, "grabber"], [3, "sneak"], [1, "dasher"]), crew([2, "grabber"], [2, "shield"], [2, "sneak"], [2, "dasher"]), crew([3, "grabber"], [2, "shield"], [2, "sneak"], [2, "dasher"])] },
  { waves: [crew([2, "grabber"], [1, "shield"], [2, "sneak"], [2, "dasher"]), crew([3, "grabber"], [2, "shield"], [2, "sneak"], [2, "dasher"]), crew([4, "grabber"], [2, "shield"], [2, "sneak"], [2, "dasher"])] },
];
