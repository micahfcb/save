import type { LevelTable } from "./index.ts";
import { crew } from "./crew.ts";

/** The last level: everybody comes once more, all four kinds, eight at once. Four large waves instead of five small ones: the whole team helps, so they are quick. */
export const crayon: LevelTable[] = [{ waves: [
  crew([8, "sneak"]),
  crew([1, "grabber"], [5, "sneak"], [1, "dasher"], [1, "grabber"]),
  crew([1, "grabber"], [1, "shield"], [4, "sneak"], [1, "dasher"], [1, "grabber"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [1, "dasher"]),
], gentle: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
] }];
