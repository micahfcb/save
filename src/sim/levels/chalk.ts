import type { LevelTable } from "./index.ts";
import { crew } from "./crew.ts";

/** Wave 1: four sneaks who toddle after the line of the hero (see trail.ts). */
export const chalk: LevelTable[] = [{ waves: [crew([4, "sneak"]), crew([2, "sneak"], [2, "dasher"], [1, "grabber"]), crew([1, "grabber"], [2, "dasher"], [1, "shield"], [1, "sneak"], [1, "grabber"])],
  gentle: [crew([3, "sneak"]), crew([2, "sneak"], [1, "dasher"], [1, "grabber"]), crew([1, "grabber"], [1, "dasher"], [1, "shield"], [1, "sneak"])] }];
