import type { LevelSound } from "./types.ts";

export const keeper: LevelSound = {
  world: "cupnight", land: "lift", hit: true,
  sound: () => import("./keeper/sound.ts"),
  recipes: () => import("./keeper/recipes.ts"),
};
