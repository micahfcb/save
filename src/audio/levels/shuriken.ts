import type { LevelSound } from "./types.ts";

export const shuriken: LevelSound = {
  world: "stardojo", land: "pin", hit: true,
  sound: () => import("./shuriken/sound.ts"),
  recipes: () => import("./shuriken/recipes.ts"),
};
