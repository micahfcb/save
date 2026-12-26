import type { LevelTable } from "./index.ts";
import { magnetIdea } from "../magnet.ts";
import { crew } from "./crew.ts";

/** The magnet swings over the sand in the waves already, and drops on whoever is under it when a pedal is kicked. */
export const building: LevelTable[] = [{ waves: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [3, "sneak"], [1, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "sneak"], [1, "dasher"]),
], idea: magnetIdea }];
