import type { LevelSound } from "./types.ts";

export const pincer: LevelSound = {
  world: "treasurecove", land: "lift", hit: true,
  sound: () => import("./pincer/sound.ts"),
  recipes: () => import("./pincer/recipes.ts"),
};
