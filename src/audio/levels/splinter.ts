import type { LevelSound } from "./types.ts";

export const splinter: LevelSound = {
  world: "sawdust", land: "lift", hit: true,
  sound: () => import("./splinter/sound.ts"),
  recipes: () => import("./splinter/recipes.ts"),
};
