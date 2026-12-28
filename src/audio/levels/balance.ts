import type { LevelSound } from "./types.ts";

export const balance: LevelSound = {
  world: "circus", land: "roll", hit: true,
  sound: () => import("./balance/sound.ts"),
  recipes: () => import("./balance/recipes.ts"),
};
