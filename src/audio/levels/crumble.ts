import type { LevelSound } from "./types.ts";

export const crumble: LevelSound = {
  world: "cookiecanyon", land: "lift", hit: true,
  sound: () => import("./crumble/sound.ts"),
  recipes: () => import("./crumble/recipes.ts"),
};
