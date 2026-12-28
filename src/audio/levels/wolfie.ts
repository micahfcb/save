import type { LevelSound } from "./types.ts";

export const wolfie: LevelSound = {
  world: "shadowstage", land: "lift", hit: true,
  sound: () => import("./wolfie/sound.ts"),
  recipes: () => import("./wolfie/recipes.ts"),
};
