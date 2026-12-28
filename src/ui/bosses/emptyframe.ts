import type { BossSigns } from "./types.ts";
export const emptyframe:BossSigns={
  hints:{
    "emptyframe-shadow":{line:"Find the shadow!",hand:"stick",arrow:"marker",high:1,done:["shadow"]},
    "emptyframe-light":{line:"Lead it to light!",hand:"stick",arrow:"marker",high:1,done:["light"]},
    "emptyframe-loop":{line:"Follow the colors!",hand:"stick",arrow:"marker",high:1,done:["loop"]},
    "emptyframe-plate":{line:"Grab the handle!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.07,done:["plate"]},
    "emptyframe-press":{line:"Hold and push!",hand:"hold",arrow:"marker",high:1,done:["texture"]},
    "emptyframe-wave":{line:"Into the light!",hand:"stick",arrow:"marker",high:1,done:["caught"]},
  },
  marks:{of:3,at:b=>b.x.done??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"emptyframe-power",powerFilm:[],pictures:["emptyframe-1"],
};
