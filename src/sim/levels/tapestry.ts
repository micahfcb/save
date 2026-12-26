import type { LevelTable } from "./index.ts";
import { banners } from "../banners.ts";
import { crew } from "./crew.ts";

/** Somebody more hides before the banners in each wave (banners.ts): one, two, two, two. */
export const tapestry: LevelTable[] = [{ idea: banners, waves: [
  crew([4, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [2, "shield"], [2, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [2, "sneak"], [1, "dasher"], [1, "grabber"]),
], gentle: [
  crew([3, "sneak"]),
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "shield"], [1, "sneak"]),
  crew([1, "grabber"], [2, "sneak"], [1, "dasher"]),
] }];
