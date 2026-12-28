import type { BossSigns } from "./types.ts";
export const pepperoni: BossSigns = {
  hints:{
    "pizza-wave":{line:"Roll an olive!",hand:"stick",arrow:"marker",high:.67,done:["olive","caught"]},
    "pizza-wheel":{line:"Run to the wheel!",hand:"stick",arrow:"marker",high:1.95,done:["align"]},
    "pizza-cut":{line:"Follow the dots!",hand:"stick",arrow:"marker",high:.56,done:["cut","slice"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",
  seek:()=>null,tips:{},power:"pepperoni-power",powerFilm:[],pictures:["pepperoni-1"],
};
