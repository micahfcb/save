import type { BossSigns } from "./types.ts";

export const thousandfaces:BossSigns={
  hints:{
    "mask-hat":{line:"Match the hat!",hand:"stick",markerAfter:8,done:["dress","match"]},
    "mask-cape":{line:"Match the cape!",hand:"stick",markerAfter:8,done:["dress","match"]},
    "mask-specs":{line:"Find those glasses!",hand:"stick",markerAfter:8,done:["dress","match"]},
    "mask-tickle":{line:"Tickle him!",hand:"action",done:["tickle"]},
    "mask-wave":{line:"Lead them here!",hand:"stick",sign:"cape",high:.81,low:true,arrow:"marker",done:["caught"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="hug"&&b.act!=="dizzy",
  seek:b=>b.act==="hug"?{after:.25,hot:true}:null,
  tips:{},power:"thousandfaces-power",powerFilm:[],pictures:["thousandfaces-1"],
};
