import type { LevelSound } from "./types.ts";

export const stamps: LevelSound = {
  world: "postoffice", land: "letter", hit: true,
  sound: () => import("./stamps/sound.ts"),
  recipes: () => import("./stamps/recipes.ts"),
};
