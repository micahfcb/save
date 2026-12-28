import type { LevelSound } from "./types.ts";

export const rattle: LevelSound = {
  world: "rattlereef", land: "lift", hit: true,
  sound: () => import("./rattle/sound.ts"),
  recipes: () => import("./rattle/recipes.ts"),
};
