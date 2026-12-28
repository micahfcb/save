import { reactiveRecipes } from "../reactive-recipes.ts";
import { config } from "./config.ts";

export { loud } from "./loud.ts";
export const packs = reactiveRecipes(config);
