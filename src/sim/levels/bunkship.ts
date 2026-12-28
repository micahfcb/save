import { rug } from "../bosses/zorp-rug.ts";
import { crew } from "./crew.ts";
import type { LevelTable } from "./index.ts";

/** The hunters come to the rug by themselves, because they run after the hero. */
export const bunkship: LevelTable[] = [{ idea: rug, waves: [
  crew([1, "grabber"], [4, "sneak"]),
  crew([2, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
