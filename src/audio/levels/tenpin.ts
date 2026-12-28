import type { LevelSound } from "./types.ts";

export const tenpin: LevelSound = {
  world: "bowlingalley", land: "roll", hit: true,
  sound: () => import("./tenpin/sound.ts"),
  recipes: () => import("./tenpin/recipes.ts"),
};
