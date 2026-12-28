import type { LevelSound } from "./types.ts";

export const bones: LevelSound = {
  world: "fossildig", land: "lift", hit: true,
  sound: () => import("./bones/sound.ts"),
  recipes: () => import("./bones/recipes.ts"),
};
