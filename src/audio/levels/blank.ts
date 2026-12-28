import type { LevelSound } from "./types.ts";

export const blank: LevelSound = {
  world: "coloringbook", land: "wet", hit: true,
  sound: () => import("./blank/sound.ts"),
  recipes: () => import("./blank/recipes.ts"),
};
