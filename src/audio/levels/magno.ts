import type { LevelSound } from "./types.ts";

export const magno: LevelSound = {
  world: "magnetlab", land: "drop", hit: true,
  sound: () => import("./magno/sound.ts"),
  recipes: () => import("./magno/recipes.ts"),
};
