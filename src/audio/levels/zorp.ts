import type { LevelSound } from "./types.ts";

export const zorp: LevelSound = {
  world: "bunkship", land: "rise", hit: true,
  sound: () => import("./zorp/sound.ts"),
  recipes: () => import("./zorp/recipes.ts"),
};
