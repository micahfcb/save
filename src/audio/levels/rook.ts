import type { LevelSound } from "./types.ts";

export const rook: LevelSound = {
  world: "chessgarden", land: "lift", hit: true,
  sound: () => import("./rook/sound.ts"),
  recipes: () => import("./rook/recipes.ts"),
};
