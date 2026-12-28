import type { LevelSound } from "./types.ts";

export const emptyframe: LevelSound = {
  world: "masterpiece", land: "open", hit: true,
  sound: () => import("./emptyframe/sound.ts"),
  recipes: () => import("./emptyframe/recipes.ts"),
};
