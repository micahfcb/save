import type { LevelTable } from "./index.ts";
import { sparkIdea } from "../spark.ts";
import { crew } from "./crew.ts";

/** The plates on the roof give a spark in the waves already, and a bulb that lights up knocks down everybody around it. So they come in bunches. */
export const storm: LevelTable[] = [{ waves: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "sneak"], [1, "dasher"]),
], idea: sparkIdea }];
