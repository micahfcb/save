import type { LevelSound } from "./types.ts";

export const giantfoot: LevelSound = {
  world: "beanstalk", land: "stomp", hit: true,
  sound: () => import("./giantfoot/sound.ts"),
  recipes: () => import("./giantfoot/recipes.ts"),
};
