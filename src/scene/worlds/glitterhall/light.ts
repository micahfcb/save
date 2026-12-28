/** Evening in the palace: a warm lamp high on the left, and gold that shines from everywhere. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(-0.42, 0.82, 0.39);
/** Toward the lamp. */
export const KEY: V3 = [-0.42 / long, 0.82 / long, 0.39 / long];
export const ROSE = "#ff6aa8", BLUSH = "#ffc4dc", CREAM = "#fff0e2", GOLD = "#e3a23c", WINE = "#8f1d5c", PLUM = "#3a1550", CHAMPAGNE = "#ffe3c0", SILVER = "#e9e4f2";
