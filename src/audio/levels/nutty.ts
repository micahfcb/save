import type { LevelSound } from "./types.ts";

export const nutty: LevelSound = {
  world: "treehouse", land: "roll", hit: true,
  sound: () => import("./nutty/sound.ts"),
  recipes: () => import("./nutty/recipes.ts"),
};
