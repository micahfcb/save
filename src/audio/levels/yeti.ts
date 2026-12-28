import type { LevelSound } from "./types.ts";

export const yeti: LevelSound = {
  world: "icerink", land: "lift", hit: true,
  sound: () => import("./yeti/sound.ts"),
  recipes: () => import("./yeti/recipes.ts"),
};
