import type { LevelSound } from "./types.ts";

export const glitz: LevelSound = {
  world: "glitterhall", land: "ring", hit: true,
  sound: () => import("./glitz/sound.ts"),
  recipes: () => import("./glitz/recipes.ts"),
};
