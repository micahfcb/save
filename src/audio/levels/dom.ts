import type { LevelSound } from "./types.ts";

export const dom: LevelSound = {
  world: "dominotown", land: "fall", hit: true,
  sound: () => import("./dom/sound.ts"),
  recipes: () => import("./dom/recipes.ts"),
};
