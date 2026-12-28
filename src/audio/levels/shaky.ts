import type { LevelSound } from "./types.ts";

export const shaky: LevelSound = {
  world: "shakebar", land: "drip", hit: true,
  sound: () => import("./shaky/sound.ts"),
  recipes: () => import("./shaky/recipes.ts"),
};
