import type { LevelSound } from "./types.ts";

export const tricky: LevelSound = {
  world: "blanketvalley", land: "run", hit: true,
  sound: () => import("./tricky/sound.ts"),
  recipes: () => import("./tricky/recipes.ts"),
};
