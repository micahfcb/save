import type { LevelSound } from "./types.ts";

export const peely: LevelSound = {
  world: "stickerbook", land: "lift", hit: true,
  sound: () => import("./peely/sound.ts"),
  recipes: () => import("./peely/recipes.ts"),
};
