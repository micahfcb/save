import type { BossSigns } from "./types.ts";
export const vase: BossSigns = {
  hints:{
    "vase-wave":{line:"Lead them here!",hand:"stick",arrow:"marker",high:.83,done:["caught"]},
    "vase-hand":{line:"Stand on a hand!",hand:"stick",arrow:"marker",high:.81,done:["pinch","match"]},
    "vase-pinch":{line:"Hold to shape!",hand:"hold",arrow:"marker",high:1.2,done:["pinch","ready"]},
    "vase-release":{line:"Let go!",hand:"lift",high:2.6,done:["match","miss"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"vase-power",powerFilm:[],pictures:["vase-1"],
};
