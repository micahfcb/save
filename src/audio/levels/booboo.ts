import type { LevelSound } from "./types.ts";

export const booboo: LevelSound = {
  world: "booclinic", land: "lift", hit: true,
  sound: () => import("./booboo/sound.ts"),
  recipes: () => import("./booboo/recipes.ts"),
};
