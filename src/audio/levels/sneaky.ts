import type { LevelSound } from "./types.ts";

export const sneaky: LevelSound = {
  world: "cluetown", land: "fade", hit: true,
  sound: () => import("./sneaky/sound.ts"),
  recipes: () => import("./sneaky/recipes.ts"),
};
