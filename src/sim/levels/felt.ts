import type { LevelTable } from "./index.ts";
import { crew } from "./crew.ts";

/** Sneaks come first, in a loose crowd: a pepper that is kicked flies through all of them. Then lids, which a pepper does not mind. */
export const felt: [LevelTable, LevelTable, LevelTable] = [
  { waves: [crew([5, "sneak"]), crew([1, "grabber"], [3, "sneak"], [1, "shield"], [1, "dasher"]), crew([1, "grabber"], [2, "shield"], [3, "sneak"], [1, "dasher"]), crew([2, "grabber"], [2, "shield"], [2, "sneak"], [1, "dasher"], [1, "grabber"])] },
  { waves: [crew([1, "grabber"], [4, "sneak"], [1, "shield"]), crew([2, "grabber"], [2, "sneak"], [2, "shield"], [2, "dasher"]), crew([3, "grabber"], [2, "sneak"], [2, "shield"], [1, "dasher"])] },
  { waves: [crew([2, "grabber"], [2, "sneak"], [1, "shield"], [1, "dasher"]), crew([3, "grabber"], [1, "sneak"], [2, "shield"], [1, "dasher"]), crew([4, "grabber"], [1, "sneak"], [2, "shield"], [1, "dasher"])] },
];
