/** The evening of the big concert. A warm white follow spot falls from the left over the shoulder of the player, and the lamps behind the stage draw a cool edge around everybody. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.62, 0.86, 0.34);
/** Toward the light. */
export const KEY: V3 = [-0.62 / long, 0.86 / long, 0.34 / long];
/** Larry's velvet, the boards, and the three colors of the lamps. None of them is a red that could be a danger. */
export const VELVET_INK = "#8e1244", BOARD = "#12505c", AMBER = "#ffc24a", AQUA = "#5fe3e0", ROSE = "#ff8fc4", IVORY = "#fbf1da", NIGHT = "#1c1a2c", CHROME_INK = "#eef1f6";
