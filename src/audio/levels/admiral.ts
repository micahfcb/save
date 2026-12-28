import type { LevelSound } from "./types.ts";

export const admiral: LevelSound = {
  world: "ducktub", land: "wake", hit: true,
  sound: () => import("./admiral/sound.ts"),
  recipes: () => import("./admiral/recipes.ts"),
};
