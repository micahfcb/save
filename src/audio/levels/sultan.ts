import type { LevelSound } from "./types.ts";

export const sultan: LevelSound = {
  world: "sandbeach", land: "wave", hit: true,
  sound: () => import("./sultan/sound.ts"),
  recipes: () => import("./sultan/recipes.ts"),
};
