import type { LevelTable } from "./index.ts";
import { crew } from "./crew.ts";

/** Wave 1 has a grabber already: see the sign, step aside, and then it is your turn. That is the question of the dragon too. */
export const origami: LevelTable[] = [{ waves: [crew([3, "sneak"], [1, "grabber"]), crew([2, "sneak"], [1, "grabber"], [2, "dasher"]), crew([1, "grabber"], [1, "shield"], [2, "dasher"], [1, "sneak"], [1, "grabber"])],
  gentle: [crew([2, "sneak"], [1, "grabber"]), crew([2, "sneak"], [1, "grabber"], [1, "dasher"]), crew([1, "grabber"], [1, "shield"], [1, "dasher"], [1, "sneak"])] }];
