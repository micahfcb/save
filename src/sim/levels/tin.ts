import type { LevelTable } from "./index.ts";
import { crew } from "./crew.ts";

/** Dashers come first: a raised wall of card in their way knocks them down. */
export const tin: [LevelTable, LevelTable, LevelTable] = [
  { waves: [crew([3, "dasher"], [3, "sneak"]), crew([1, "grabber"], [2, "dasher"], [2, "shield"], [2, "sneak"], [1, "grabber"]), crew([2, "grabber"], [2, "dasher"], [1, "shield"], [2, "sneak"], [1, "grabber"])] },
  { waves: [crew([1, "grabber"], [3, "dasher"], [2, "sneak"]), crew([2, "grabber"], [2, "dasher"], [2, "shield"], [2, "sneak"]), crew([3, "grabber"], [2, "dasher"], [2, "shield"], [1, "sneak"])] },
  { waves: [crew([2, "grabber"], [2, "dasher"], [1, "shield"], [1, "sneak"]), crew([3, "grabber"], [2, "dasher"], [1, "shield"], [2, "sneak"]), crew([4, "grabber"], [2, "dasher"], [2, "shield"], [1, "sneak"])] },
];
