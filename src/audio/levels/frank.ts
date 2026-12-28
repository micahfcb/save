import type { LevelSound } from "./types.ts";

export const frank: LevelSound = {
  world: "grillpark", land: "lift", hit: true,
  sound: () => import("./frank/sound.ts"),
  recipes: () => import("./frank/recipes.ts"),
};
