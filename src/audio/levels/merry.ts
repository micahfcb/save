import type { LevelSound } from "./types.ts";

export const merry: LevelSound = {
  world: "carousel", land: "fade", hit: true,
  sound: () => import("./merry/sound.ts"),
  recipes: () => import("./merry/recipes.ts"),
};
