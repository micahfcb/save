import type { LevelTable } from "./index.ts";
import { fountain } from "../bosses/splash-pumps.ts";
import { crew } from "./crew.ts";

/** They splash about round the fountain. First a crowd that has to be made wet, then lids, which do not help against water from below. */
export const pool: LevelTable[] = [{ idea: fountain, waves: [
  crew([6, "sneak"]),
  crew([1, "grabber"], [4, "sneak"], [1, "shield"], [1, "dasher"]),
  crew([1, "grabber"], [2, "shield"], [3, "sneak"], [1, "dasher"], [1, "grabber"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "shield"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"]),
] }];
