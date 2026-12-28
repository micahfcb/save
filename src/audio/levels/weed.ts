import type { LevelSound } from "./types.ts";

export const weed: LevelSound = {
  world: "gianthedge", land: "lift", hit: true,
  sound: () => import("./weed/sound.ts"),
  recipes: () => import("./weed/recipes.ts"),
};
