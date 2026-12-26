import type { LevelTable } from "./index.ts";
import { tire } from "../bosses/swinger-tire.ts";
import { crew } from "./crew.ts";

/** Three gangs of the playground. An empty tire swings through them already: whoever pushes it knocks down everybody in its way. */
export const playground: LevelTable[] = [{ idea: tire, waves: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [4, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [4, "sneak"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
] }];
