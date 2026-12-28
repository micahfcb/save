import type { LevelSound } from "./types.ts";

export const gloop: LevelSound = {
  world: "slimelab", land: "gulp", hit: true,
  sound: () => import("./gloop/sound.ts"),
  recipes: () => import("./gloop/recipes.ts"),
};
