import type { LevelTable } from "./index.ts";
import { spoolIdea } from "../spools.ts";
import { crew } from "./crew.ts";

/** Two small printers and two spools are there in the waves already: the wrong colour makes noodles, and they tie up everybody near by. */
export const printlab: LevelTable[] = [{ waves: [
  crew([6, "sneak"]),
  crew([1, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([1, "grabber"], [2, "shield"], [2, "sneak"], [2, "dasher"]),
], gentle: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "sneak"], [1, "dasher"]),
], idea: spoolIdea }];
