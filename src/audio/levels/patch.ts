import type { LevelSound } from "./types.ts";

export const patch: LevelSound = {
  world: "quiltland", land: "cover", hit: true,
  sound: () => import("./patch/sound.ts"),
  recipes: () => import("./patch/recipes.ts"),
};
