import type { LevelSound } from "./types.ts";

export const wobble: LevelSound = {
  world: "jellycastle", land: "lift", hit: true,
  sound: () => import("./wobble/sound.ts"),
  recipes: () => import("./wobble/recipes.ts"),
};
