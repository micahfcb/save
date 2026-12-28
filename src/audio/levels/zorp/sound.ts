import { reactiveSound } from "../reactive.ts";
import { config } from "./config.ts";

export const { world, boss } = reactiveSound(config);
