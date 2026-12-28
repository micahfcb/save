import type { LevelSound } from "./types.ts";

export const rusty: LevelSound = {
  world: "wildforest", land: "moss", hit: true,
  sound: () => import("./rusty/sound.ts"),
  recipes: () => import("./rusty/recipes.ts"),
};
