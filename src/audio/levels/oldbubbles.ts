import type { LevelSound } from "./types.ts";

export const oldbubbles: LevelSound = {
  world: "fishpond", land: "lift", hit: true,
  sound: () => import("./oldbubbles/sound.ts"),
  recipes: () => import("./oldbubbles/recipes.ts"),
};
