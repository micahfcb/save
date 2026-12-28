import type { LevelSound } from "./types.ts";

export const windy: LevelSound = {
  world: "minigolf", land: "fade", hit: true,
  sound: () => import("./windy/sound.ts"),
  recipes: () => import("./windy/recipes.ts"),
};
