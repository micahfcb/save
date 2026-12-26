import type { LevelTable } from "./index.ts";
import { cart } from "../bosses/turbo-cart.ts";
import { crew } from "./crew.ts";

/** Dashers are at home here: they run in quick bursts, as he does. The last wave has one lid, for the partner. A toy cart drives laps already, and the arrow turns for it as it will for him. */
export const racetrack: LevelTable[] = [{ idea: cart, waves: [
  crew([4, "sneak"], [2, "dasher"]),
  crew([1, "grabber"], [2, "dasher"], [3, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [2, "dasher"], [3, "sneak"], [1, "grabber"]),
], gentle: [
  crew([3, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "dasher"], [3, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"], [2, "sneak"]),
] }];
