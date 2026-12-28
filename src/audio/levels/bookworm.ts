import type { LevelSound } from "./types.ts";

export const bookworm: LevelSound = {
  world: "bookshelf", land: "fall", hit: true,
  sound: () => import("./bookworm/sound.ts"),
  recipes: () => import("./bookworm/recipes.ts"),
};
