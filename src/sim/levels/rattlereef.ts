import type { LevelTable } from "./index.ts";
import { rattles } from "../rattle.ts";
import { crew } from "./crew.ts";

/** They start around the hoop, so that the rattle finds somebody who follows it at once. It also gets those with a lid. */
export const rattlereef: LevelTable[] = [{ idea: rattles, waves: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [2, "shield"], [3, "sneak"]),
  crew([2, "grabber"], [1, "shield"], [2, "sneak"], [2, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"], [2, "sneak"]),
] }];
