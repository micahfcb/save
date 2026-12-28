import type { BossSigns } from "./types.ts";
export const grain:BossSigns={
  hints:{
    "grain-wave":{line:"Lure them here!",hand:"stick",arrow:"marker",high:.91,done:["caught"]},
    "grain-rice":{line:"Gather the rice!",hand:"stick",arrow:"marker",high:.74,done:["grain"]},
    "grain-lead":{line:"Cross the mat!",hand:"stick",arrow:"marker",high:.83,done:["center"]},
    "grain-grab":{line:"Hold the handle!",hand:s=>s.grabs==="grab"?"hold":"stick",arrow:"marker",high:1.29,done:["grip"]},
    "grain-pull":{line:"Hold and pull!",hand:"hold",arrow:"marker",high:.9,done:["fold","miss"]},
    "grain-tuck":{line:"Tuck that corner!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.22,done:["tuck"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"grain-power",powerFilm:[],pictures:["grain-1"],
};
