import type { LevelSound } from "./types.ts";

export const jumbo: LevelSound = {
  world: "cloudport", land: "lift", hit: true,
  sound: () => import("./jumbo/sound.ts"),
  recipes: () => import("./jumbo/recipes.ts"),
};
