/** Written by scripts/register.ts from the files in this folder. Do not edit it: run `npm run register`. */
import type { WorldId } from "../../contract.ts";
import type { LevelTable } from "./index.ts";
import { painting } from "./painting.ts";
import { comic } from "./comic.ts";
import { popup } from "./popup.ts";
import { tin } from "./tin.ts";
import { felt } from "./felt.ts";
import { mosaic } from "./mosaic.ts";
import { chalk } from "./chalk.ts";
import { origami } from "./origami.ts";
import { crayon } from "./crayon.ts";
import { bathroom } from "./bathroom.ts";
import { storm } from "./storm.ts";
import { space } from "./space.ts";
import { bedroom } from "./bedroom.ts";
import { songland } from "./songland.ts";
import { snowglobe } from "./snowglobe.ts";
import { racetrack } from "./racetrack.ts";
import { court } from "./court.ts";
import { noodlebar } from "./noodlebar.ts";
import { clockwork } from "./clockwork.ts";
import { building } from "./building.ts";
import { tapestry } from "./tapestry.ts";
import { mirrors } from "./mirrors.ts";
import { lunchbox } from "./lunchbox.ts";
import { stage } from "./stage.ts";
import { blocks } from "./blocks.ts";
import { snowbowl } from "./snowbowl.ts";
import { pool } from "./pool.ts";
import { playground } from "./playground.ts";
import { orbits } from "./orbits.ts";
import { bang } from "./bang.ts";
import { papersky } from "./papersky.ts";
import { printlab } from "./printlab.ts";
import { penland } from "./penland.ts";
import { coloringbook } from "./coloringbook.ts";
import { sawdust } from "./sawdust.ts";
import { quiltland } from "./quiltland.ts";
import { stickerbook } from "./stickerbook.ts";
import { glitterhall } from "./glitterhall.ts";
import { dimsum } from "./dimsum.ts";
import { sundae } from "./sundae.ts";
import { donutdrive } from "./donutdrive.ts";
import { shakebar } from "./shakebar.ts";
import { grillpark } from "./grillpark.ts";
import { ricepaddy } from "./ricepaddy.ts";
import { cookiecanyon } from "./cookiecanyon.ts";
import { lollylane } from "./lollylane.ts";
import { chocoriver } from "./chocoriver.ts";
import { pizzakitchen } from "./pizzakitchen.ts";
import { cupnight } from "./cupnight.ts";
import { booclinic } from "./booclinic.ts";
import { bunkship } from "./bunkship.ts";
import { pajamaparty } from "./pajamaparty.ts";
import { blanketvalley } from "./blanketvalley.ts";
import { rattlereef } from "./rattlereef.ts";
import { gogglebay } from "./gogglebay.ts";
import { ducktub } from "./ducktub.ts";
import { firehouse } from "./firehouse.ts";
import { fossildig } from "./fossildig.ts";
import { volcano } from "./volcano.ts";
import { treasurecove } from "./treasurecove.ts";
import { jellycastle } from "./jellycastle.ts";
import { gianthedge } from "./gianthedge.ts";
import { honeyhive } from "./honeyhive.ts";
import { sleepyfarm } from "./sleepyfarm.ts";
import { trainroom } from "./trainroom.ts";
import { cloudport } from "./cloudport.ts";
import { toolbox } from "./toolbox.ts";
import { magnetlab } from "./magnetlab.ts";
import { slimelab } from "./slimelab.ts";
import { shadowstage } from "./shadowstage.ts";
import { marionettes } from "./marionettes.ts";
import { fishpond } from "./fishpond.ts";
import { bowlingalley } from "./bowlingalley.ts";
import { pinball } from "./pinball.ts";
import { minigolf } from "./minigolf.ts";
import { chessgarden } from "./chessgarden.ts";
import { bookshelf } from "./bookshelf.ts";
import { postoffice } from "./postoffice.ts";
import { junglevine } from "./junglevine.ts";
import { icerink } from "./icerink.ts";
import { sandbeach } from "./sandbeach.ts";
import { cloudworks } from "./cloudworks.ts";
import { rocketyard } from "./rocketyard.ts";
import { rovervalley } from "./rovervalley.ts";
import { carousel } from "./carousel.ts";
import { dressup } from "./dressup.ts";
import { robotworks } from "./robotworks.ts";
import { zipperland } from "./zipperland.ts";
import { treehouse } from "./treehouse.ts";
import { potteryshed } from "./potteryshed.ts";
import { dominotown } from "./dominotown.ts";
import { stardojo } from "./stardojo.ts";
import { choirhill } from "./choirhill.ts";
import { wildforest } from "./wildforest.ts";
import { cluetown } from "./cluetown.ts";
import { plushmountain } from "./plushmountain.ts";
import { nightzoo } from "./nightzoo.ts";
import { beanstalk } from "./beanstalk.ts";
import { circus } from "./circus.ts";
import { masterpiece } from "./masterpiece.ts";

export const LEVEL_TABLES: Partial<Record<WorldId, LevelTable[]>> = {
  painting,
  comic,
  popup,
  tin,
  felt,
  mosaic,
  chalk,
  origami,
  crayon,
  bathroom,
  storm,
  space,
  bedroom,
  songland,
  snowglobe,
  racetrack,
  court,
  noodlebar,
  clockwork,
  building,
  tapestry,
  mirrors,
  lunchbox,
  stage,
  blocks,
  snowbowl,
  pool,
  playground,
  orbits,
  bang,
  papersky,
  printlab,
  penland,
  coloringbook,
  sawdust,
  quiltland,
  stickerbook,
  glitterhall,
  dimsum,
  sundae,
  donutdrive,
  shakebar,
  grillpark,
  ricepaddy,
  cookiecanyon,
  lollylane,
  chocoriver,
  pizzakitchen,
  cupnight,
  booclinic,
  bunkship,
  pajamaparty,
  blanketvalley,
  rattlereef,
  gogglebay,
  ducktub,
  firehouse,
  fossildig,
  volcano,
  treasurecove,
  jellycastle,
  gianthedge,
  honeyhive,
  sleepyfarm,
  trainroom,
  cloudport,
  toolbox,
  magnetlab,
  slimelab,
  shadowstage,
  marionettes,
  fishpond,
  bowlingalley,
  pinball,
  minigolf,
  chessgarden,
  bookshelf,
  postoffice,
  junglevine,
  icerink,
  sandbeach,
  cloudworks,
  rocketyard,
  rovervalley,
  carousel,
  dressup,
  robotworks,
  zipperland,
  treehouse,
  potteryshed,
  dominotown,
  stardojo,
  choirhill,
  wildforest,
  cluetown,
  plushmountain,
  nightzoo,
  beanstalk,
  circus,
  masterpiece,
};
/** Here everything is there already. In the built game this gets the file of one of them. */
export const loadWaves = async (_id: WorldId): Promise<void> => {};
