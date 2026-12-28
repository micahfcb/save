import type { LevelSound } from "./types.ts";

export const vase: LevelSound = {
  world: "potteryshed", land: "trap", hit: true,
  sound: () => import("./vase/sound.ts"),
  recipes: () => import("./vase/recipes.ts"),
};
