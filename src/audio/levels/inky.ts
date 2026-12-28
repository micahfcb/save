import type { LevelSound } from "./types.ts";

export const inky: LevelSound = {
  world: "penland", land: "lift", hit: true,
  sound: () => import("./inky/sound.ts"),
  recipes: () => import("./inky/recipes.ts"),
};
