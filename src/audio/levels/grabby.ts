import type { LevelSound } from "./types.ts";

export const grabby: LevelSound = {
  world: "plushmountain", land: "lift", hit: true,
  sound: () => import("./grabby/sound.ts"),
  recipes: () => import("./grabby/recipes.ts"),
};
