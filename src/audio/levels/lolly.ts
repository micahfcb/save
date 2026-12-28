import type { LevelSound } from "./types.ts";

export const lolly: LevelSound = {
  world: "lollylane", land: "swirl", hit: true,
  sound: () => import("./lolly/sound.ts"),
  recipes: () => import("./lolly/recipes.ts"),
};
