import type { LevelSound } from "./types.ts";

export const diva: LevelSound = {
  world: "choirhill", land: "sway", hit: true,
  sound: () => import("./diva/sound.ts"),
  recipes: () => import("./diva/recipes.ts"),
};
