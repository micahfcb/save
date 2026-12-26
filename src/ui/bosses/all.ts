/** Written by scripts/register.ts from the files in this folder. Do not edit it: run `npm run register`. */
import type { BossId } from "../../contract.ts";
import type { BossSigns } from "./types.ts";
import { gift } from "./gift.ts";

export const BOSS_SIGNS: Partial<Record<BossId, BossSigns>> = {
  gift,
};
