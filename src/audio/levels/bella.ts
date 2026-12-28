import type { LevelSound } from "./types.ts";

export const bella: LevelSound = {
  world: "robotworks", land: "haul", hit: true,
  sound: () => import("./bella/sound.ts"),
  recipes: () => import("./bella/recipes.ts"),
};
