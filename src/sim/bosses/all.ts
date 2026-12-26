/** Written by scripts/register.ts from the files in this folder. Do not edit it: run `npm run register`. */
import type { BossId } from "../../contract.ts";
import type { BossRules } from "./boss.ts";
import { ghost } from "./ghost.ts";
import { word } from "./word.ts";
import { pitch } from "./pitch.ts";
import { robot } from "./robot.ts";
import { sock } from "./sock.ts";
import { octopus } from "./octopus.ts";
import { vacuum } from "./vacuum.ts";
import { dragon } from "./dragon.ts";
import { scribble } from "./scribble.ts";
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

export const BOSSES: Partial<Record<BossId, BossRules>> = {
  ghost,
  word,
  pitch,
  robot,
  sock,
  octopus,
  vacuum,
  dragon,
  scribble,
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
/** Here everything is there already. In the built game this gets the file of one of them. */
export const loadRules = async (_id: BossId): Promise<void> => {};
