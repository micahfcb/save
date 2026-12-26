/** Written by scripts/register.ts from the files in this folder. Do not edit it: run `npm run register`. */
import type { BossId } from "../../../contract.ts";
import type { Fight } from "../fights.ts";
import { zap } from "./zap.ts";
import { blackhole } from "./blackhole.ts";
import { spider } from "./spider.ts";
import { gift } from "./gift.ts";
import { turbo } from "./turbo.ts";

export const OWN_FIGHTS: Partial<Record<BossId, Fight>> = {
  zap,
  blackhole,
  spider,
  gift,
  turbo,
};
