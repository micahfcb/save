import type { LevelTable } from "./index.ts";
import { truck } from "../remote.ts";
import { crew } from "./crew.ts";

/** The first ones stand on the rug where the truck of the remote control drives through them. In the second wave lids: the truck does not mind them. */
export const bedroom: LevelTable[] = [{ idea: truck, waves: [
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
