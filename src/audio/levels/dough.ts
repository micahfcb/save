import type { LevelSound } from "./types.ts";

export const dough: LevelSound = {
  world: "donutdrive", land: "burst", hit: true,
  sound: () => import("./dough/sound.ts"),
  recipes: () => import("./dough/recipes.ts"),
};
