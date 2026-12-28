import type { LevelSound } from "./types.ts";

export const launchy: LevelSound = {
  world: "rocketyard", land: "lift", hit: true,
  sound: () => import("./launchy/sound.ts"),
  recipes: () => import("./launchy/recipes.ts"),
};
