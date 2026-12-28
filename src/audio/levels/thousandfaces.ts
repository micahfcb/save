import type { LevelSound } from "./types.ts";

export const thousandfaces: LevelSound = {
  world: "dressup", land: "lift", hit: true,
  sound: () => import("./thousandfaces/sound.ts"),
  recipes: () => import("./thousandfaces/recipes.ts"),
};
