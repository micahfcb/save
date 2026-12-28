import type { LevelSound } from "./types.ts";

export const blaze: LevelSound = {
  world: "firehouse", hit: true,
  sound: () => import("./blaze/sound.ts"),
  recipes: () => import("./blaze/recipes.ts"),
};
