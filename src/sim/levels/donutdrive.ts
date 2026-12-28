import type { LevelTable } from "./index.ts";
import { bun } from "../bosses/dough-bun.ts";
import { crew } from "./crew.ts";

/** The first three stand in a row behind the old donut, so the very first press of the level can knock them down. The last wave has one lid, for the partner. */
export const donutdrive: LevelTable[] = [{ idea: bun, waves: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [3, "sneak"], [1, "dasher"], [1, "grabber"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [3, "sneak"]),
] }];
