import type { LevelSound } from "./types.ts";

export const pepperoni: LevelSound = {
  world: "pizzakitchen", land: "lift", hit: true,
  sound: () => import("./pepperoni/sound.ts"),
  recipes: () => import("./pepperoni/recipes.ts"),
};
