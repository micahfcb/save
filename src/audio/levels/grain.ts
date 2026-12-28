import type { LevelSound } from "./types.ts";

export const grain: LevelSound = {
  world: "ricepaddy", land: "glue", hit: true,
  sound: () => import("./grain/sound.ts"),
  recipes: () => import("./grain/recipes.ts"),
};
