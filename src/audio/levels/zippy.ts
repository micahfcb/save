import type { LevelSound } from "./types.ts";

export const zippy: LevelSound = {
  world: "zipperland", land: "lift", hit: true,
  sound: () => import("./zippy/sound.ts"),
  recipes: () => import("./zippy/recipes.ts"),
};
