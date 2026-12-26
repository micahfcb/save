import type { LevelTable } from "./index.ts";
import { box } from "../bosses/rocker-box.ts";
import { crew } from "./crew.ts";

/** The first two stand where the speaker points after one kick, so the very first press of the level can knock two down. The last wave has one lid, for the partner. */
export const stage: LevelTable[] = [{ idea: box, waves: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [3, "sneak"], [1, "dasher"], [1, "grabber"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [3, "sneak"]),
] }];
