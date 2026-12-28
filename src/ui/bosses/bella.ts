import type { BossSigns } from "./types.ts";
import type { GameState } from "../../contract.ts";

const grab=(s:GameState)=>s.grabs==="grab"?"grab":"stick";
export const bella:BossSigns={
  hints:{
    "bella-wave":{line:"Use the belt!",hand:"stick",arrow:"marker",high:.88,done:["caught"]},
    "bella-switch":{line:"Kick the lever!",hand:s=>s.target!=null&&s.button==="kick"?"action":"stick",arrow:"marker",high:1.11,done:["lever"]},
    "bella-take":{line:"Take the ribbon!",hand:grab,arrow:"marker",high:.94,done:["ribbon"]},
    "bella-feed":{line:"Thread the ribbon!",hand:grab,arrow:"marker",high:.98,done:["feed"]},
    "bella-follow":{line:"Follow the stamps!",hand:"stick",arrow:"marker",high:.76,done:["pass"]},
  },
  marks:{of:3,at:b=>b.x.packed??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"bella-power",powerFilm:[],pictures:["bella-1"],
};
