import type { LevelSound } from "./types.ts";

export const grumble: LevelSound = {
  world: "volcano", land: "lift", hit: true,
  sound: () => import("./grumble/sound.ts"),
  recipes: () => import("./grumble/recipes.ts"),
};
