import type { LevelSound } from "./types.ts";

export const yawn: LevelSound = {
  world: "pajamaparty", land: "lift", hit: true,
  sound: () => import("./yawn/sound.ts"),
  recipes: () => import("./yawn/recipes.ts"),
};
