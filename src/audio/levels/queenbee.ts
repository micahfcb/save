import type { LevelSound } from "./types.ts";

export const queenbee: LevelSound = {
  world: "honeyhive", land: "lift", hit: true,
  sound: () => import("./queenbee/sound.ts"),
  recipes: () => import("./queenbee/recipes.ts"),
};
