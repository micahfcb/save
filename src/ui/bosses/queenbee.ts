import type { BossSigns } from "./types.ts";
export const queenbee: BossSigns = {
  hints:{
    "bee-wave":{line:"Use the honey!",hand:"stick",sign:"stick",high:.67,low:true,arrow:"marker",done:["caught"]},
    "bee-trace":{line:"Fill the picture!",hand:"stick",done:["fill"]},
    "bee-guard":{line:"Stand on it!",hand:"stick",high:1.02,arrow:"marker",done:["block","wipe"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",
  seek:()=>null,tips:{},power:"queenbee-power",powerFilm:[],pictures:["queenbee-1"],
};
