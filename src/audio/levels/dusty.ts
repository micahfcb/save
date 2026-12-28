import type { LevelSound } from "./types.ts";

export const dusty: LevelSound = {
  world: "rovervalley", land: "lift", hit: true,
  sound: () => import("./dusty/sound.ts"),
  recipes: () => import("./dusty/recipes.ts"),
};
