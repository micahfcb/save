import type { LevelSound } from "./types.ts";

export const choo: LevelSound = {
  world: "trainroom", land: "lift", hit: true,
  sound: () => import("./choo/sound.ts"),
  recipes: () => import("./choo/recipes.ts"),
};
