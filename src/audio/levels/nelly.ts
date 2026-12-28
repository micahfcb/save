import type { LevelSound } from "./types.ts";

export const nelly: LevelSound = {
  world: "gogglebay", land: "lift", hit: true,
  sound: () => import("./nelly/sound.ts"),
  recipes: () => import("./nelly/recipes.ts"),
};
