import type { LevelTable } from "./index.ts";
import { seed } from "../bosses/bigbang-seed.ts";
import { crew } from "./crew.ts";

/** The last three gangs of the room, in a white nothing. Small seeds of stars lie on the floor: whoever kicks one makes a little big bang. */
export const bang: LevelTable[] = [{ idea: seed, waves: [
  crew([5, "sneak"]),
  crew([1, "grabber"], [4, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"], [3, "sneak"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [4, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [3, "sneak"]),
] }];
