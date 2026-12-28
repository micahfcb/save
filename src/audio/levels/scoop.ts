import type { LevelSound } from "./types.ts";

export const scoop: LevelSound = {
  world: "sundae", land: "lift", hit: true,
  sound: () => import("./scoop/sound.ts"),
  recipes: () => import("./scoop/recipes.ts"),
};
