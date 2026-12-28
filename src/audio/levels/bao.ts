import type { LevelSound } from "./types.ts";

export const bao: LevelSound = {
  world: "dimsum", land: "lift", hit: true,
  sound: () => import("./bao/sound.ts"),
  recipes: () => import("./bao/recipes.ts"),
};
