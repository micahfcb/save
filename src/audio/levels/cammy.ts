import type { LevelSound } from "./types.ts";

export const cammy: LevelSound = {
  world: "nightzoo", land: "ambush", hit: true,
  sound: () => import("./cammy/sound.ts"),
  recipes: () => import("./cammy/recipes.ts"),
};
