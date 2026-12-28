import type { LevelSound } from "./types.ts";

export const strings: LevelSound = {
  world: "marionettes", land: "lift", hit: true,
  sound: () => import("./strings/sound.ts"),
  recipes: () => import("./strings/recipes.ts"),
};
