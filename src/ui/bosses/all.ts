/** Written by scripts/register.ts from the files in this folder. Do not edit it: run `npm run register`. */
import type { BossId } from "../../contract.ts";
import type { BossSigns } from "./types.ts";
import { plop } from "./plop.ts";
import { zap } from "./zap.ts";
import { blackhole } from "./blackhole.ts";
import { spider } from "./spider.ts";
import { lacabaca } from "./lacabaca.ts";
import { gift } from "./gift.ts";
import { turbo } from "./turbo.ts";
import { hoop } from "./hoop.ts";
import { clock } from "./clock.ts";
import { digger } from "./digger.ts";
import { crest } from "./crest.ts";
import { copycat } from "./copycat.ts";
import { nugget } from "./nugget.ts";
import { rocker } from "./rocker.ts";
import { cheese } from "./cheese.ts";
import { splash } from "./splash.ts";
import { swinger } from "./swinger.ts";

export const BOSS_SIGNS: Partial<Record<BossId, BossSigns>> = {
  plop,
  zap,
  blackhole,
  spider,
  lacabaca,
  gift,
  turbo,
  hoop,
  clock,
  digger,
  crest,
  copycat,
  nugget,
  rocker,
  cheese,
  splash,
  swinger,
};
