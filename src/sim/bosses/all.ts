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
import { ramen } from "./ramen.ts";
import { clock } from "./clock.ts";
import { digger } from "./digger.ts";
import { crest } from "./crest.ts";
import { copycat } from "./copycat.ts";
import { nugget } from "./nugget.ts";
import { rocker } from "./rocker.ts";
import { tower } from "./tower.ts";
import { cheese } from "./cheese.ts";
import { splash } from "./splash.ts";
import { swinger } from "./swinger.ts";
import { quasar } from "./quasar.ts";
import { bigbang } from "./bigbang.ts";
import { glider } from "./glider.ts";
import { printer } from "./printer.ts";
import { inky } from "./inky.ts";
import { blank } from "./blank.ts";
import { splinter } from "./splinter.ts";
import { patch } from "./patch.ts";
import { peely } from "./peely.ts";
import { glitz } from "./glitz.ts";
import { bao } from "./bao.ts";
import { scoop } from "./scoop.ts";
import { dough } from "./dough.ts";
import { shaky } from "./shaky.ts";
import { frank } from "./frank.ts";
import { grain } from "./grain.ts";
import { crumble } from "./crumble.ts";
import { lolly } from "./lolly.ts";
import { fondue } from "./fondue.ts";
import { pepperoni } from "./pepperoni.ts";
import { keeper } from "./keeper.ts";
import { booboo } from "./booboo.ts";
import { zorp } from "./zorp.ts";
import { yawn } from "./yawn.ts";
import { tricky } from "./tricky.ts";
import { rattle } from "./rattle.ts";
import { nelly } from "./nelly.ts";
import { admiral } from "./admiral.ts";
import { blaze } from "./blaze.ts";
import { bones } from "./bones.ts";
import { grumble } from "./grumble.ts";
import { pincer } from "./pincer.ts";
import { wobble } from "./wobble.ts";
import { weed } from "./weed.ts";
import { queenbee } from "./queenbee.ts";
import { cockle } from "./cockle.ts";
import { choo } from "./choo.ts";
import { jumbo } from "./jumbo.ts";
import { bolt } from "./bolt.ts";
import { magno } from "./magno.ts";
import { gloop } from "./gloop.ts";
import { wolfie } from "./wolfie.ts";
import { strings } from "./strings.ts";
import { oldbubbles } from "./oldbubbles.ts";
import { tenpin } from "./tenpin.ts";
import { tilt } from "./tilt.ts";
import { windy } from "./windy.ts";
import { rook } from "./rook.ts";
import { bookworm } from "./bookworm.ts";
import { stamps } from "./stamps.ts";
import { sally } from "./sally.ts";
import { yeti } from "./yeti.ts";
import { sultan } from "./sultan.ts";
import { drizzle } from "./drizzle.ts";
import { launchy } from "./launchy.ts";
import { dusty } from "./dusty.ts";
import { merry } from "./merry.ts";
import { thousandfaces } from "./thousandfaces.ts";
import { bella } from "./bella.ts";
import { zippy } from "./zippy.ts";
import { nutty } from "./nutty.ts";
import { vase } from "./vase.ts";
import { dom } from "./dom.ts";
import { shuriken } from "./shuriken.ts";
import { diva } from "./diva.ts";
import { rusty } from "./rusty.ts";
import { sneaky } from "./sneaky.ts";
import { grabby } from "./grabby.ts";
import { cammy } from "./cammy.ts";
import { giantfoot } from "./giantfoot.ts";
import { balance } from "./balance.ts";
import { emptyframe } from "./emptyframe.ts";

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
  ramen,
  clock,
  digger,
  crest,
  copycat,
  nugget,
  rocker,
  tower,
  cheese,
  splash,
  swinger,
  quasar,
  bigbang,
  glider,
  printer,
  inky,
  blank,
  splinter,
  patch,
  peely,
  glitz,
  bao,
  scoop,
  dough,
  shaky,
  frank,
  grain,
  crumble,
  lolly,
  fondue,
  pepperoni,
  keeper,
  booboo,
  zorp,
  yawn,
  tricky,
  rattle,
  nelly,
  admiral,
  blaze,
  bones,
  grumble,
  pincer,
  wobble,
  weed,
  queenbee,
  cockle,
  choo,
  jumbo,
  bolt,
  magno,
  gloop,
  wolfie,
  strings,
  oldbubbles,
  tenpin,
  tilt,
  windy,
  rook,
  bookworm,
  stamps,
  sally,
  yeti,
  sultan,
  drizzle,
  launchy,
  dusty,
  merry,
  thousandfaces,
  bella,
  zippy,
  nutty,
  vase,
  dom,
  shuriken,
  diva,
  rusty,
  sneaky,
  grabby,
  cammy,
  giantfoot,
  balance,
  emptyframe,
};
/** Here everything is there already. In the built game this gets the file of one of them. */
export const loadRules = async (_id: BossId): Promise<void> => {};
