/** Written by scripts/register.ts from the files in this folder. Do not edit it: run `npm run register`. */
import type { BossId } from "../../../contract.ts";
import type { Fight } from "../fights.ts";
import { gift } from "./gift.ts";

export const OWN_FIGHTS: Partial<Record<BossId, Fight>> = {
  gift,
};
