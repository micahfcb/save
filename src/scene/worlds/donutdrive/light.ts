/** Half past six in the bakery. The first sun comes through the big window on the left, over the shoulder of the player, and everything smells of sugar. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.56, 0.80, 0.42);
/** Toward the light. */
export const KEY: V3 = [-0.56 / long, 0.80 / long, 0.42 / long];
export const PINK = "#ff86b4", CHOCO = "#5a2c18", CREAM = "#fff3dc", MINT = "#8fd8c0", BUTTER = "#ffd76a", LILAC = "#b79af0", SKY = "#7cc4f2", GOLDEN = "#d08a3e", PALE = "#f6dca6", STEEL = "#e8ecee", GOLD = "#ffc83a", COCOA = "#4a2a1e", BLUE = "#3f7fd8";
/** What lies on the glaze. On pink all of them can be told apart. */
export const SPRINKLES = ["#ffffff", "#ffe04a", "#4fb4f5", "#58d9a0", "#8a5cf0", "#fff3b0"];
