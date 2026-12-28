import type { LevelSound } from "./types.ts";

export const bolt: LevelSound = {
  world: "toolbox", land: "ricochet", hit: true,
  sound: () => import("./bolt/sound.ts"),
  recipes: () => import("./bolt/recipes.ts"),
};
