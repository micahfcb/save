import type { LevelTable } from "./index.ts";
import { wind } from "../wind.ts";
import { crew } from "./crew.ts";

/** They start around the fan, so that its wind finds somebody at once. It also catches those with a lid. */
export const papersky: LevelTable[] = [{ idea: wind, waves: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [2, "shield"], [3, "sneak"]),
  crew([1, "grabber"], [2, "dasher"], [3, "sneak"]),
  crew([1, "grabber"], [2, "shield"], [2, "sneak"], [1, "dasher"], [1, "grabber"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"]),
  crew([1, "grabber"], [1, "dasher"], [2, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"], [2, "sneak"]),
] }];
