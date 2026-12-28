import type { LevelSound } from "./types.ts";

export const cockle: LevelSound = {
  world: "sleepyfarm", land: "vanish", hit: true,
  sound: () => import("./cockle/sound.ts"),
  recipes: () => import("./cockle/recipes.ts"),
};
