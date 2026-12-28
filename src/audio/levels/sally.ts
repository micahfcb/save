import type { LevelSound } from "./types.ts";

export const sally: LevelSound = {
  world: "junglevine", land: "coil", hit: true,
  sound: () => import("./sally/sound.ts"),
  recipes: () => import("./sally/recipes.ts"),
};
