import type { LevelSound } from "./types.ts";

export const fondue: LevelSound = {
  world: "chocoriver", land: "sweep", hit: true,
  sound: () => import("./fondue/sound.ts"),
  recipes: () => import("./fondue/recipes.ts"),
};
