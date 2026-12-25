import type { LevelTable } from "./index.ts";
import { crew } from "./crew.ts";

/** The first one is alone and teaches the switch (see `lesson` in crooks/shield.ts). In all waves the lids ask the question of this world: the lid is before the played hero, and the partner behind. */
const first: LevelTable = { waves: [crew([1, "shield"]), crew([2, "shield"], [3, "sneak"], [1, "grabber"]), crew([1, "grabber"], [2, "shield"], [3, "sneak"], [1, "dasher"], [1, "grabber"])] };
/** Rounds 2 and 3 are not made yet. */
export const mosaic: [LevelTable, LevelTable, LevelTable] = [first, first, first];
