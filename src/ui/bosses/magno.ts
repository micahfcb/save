import type { BossSigns } from "./types.ts";
export const magno: BossSigns = {
  hints:{
    "magno-wave":{line:"Try a charge!",hand:"stick",arrow:"marker",high:1.09,done:["pol","caught"]},
    "magno-pad":{line:"Match his sign!",hand:"stick",arrow:"marker",high:1.41,done:["pol"]},
    "magno-steer":{line:"Aim for the fridge!",hand:"stick",arrow:"marker",high:.73,done:["push","pull","snap"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"magno-power",powerFilm:[],pictures:["magno-1"],
};
