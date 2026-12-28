import type { BossSigns } from "./types.ts";

export const lolly:BossSigns={
  hints:{
    "lolly-wave":{line:"Find the swirl!",hand:"stick",arrow:"marker",high:.85,done:["caught"]},
    "lolly-step":{line:"Step on the stripe!",hand:"stick",arrow:"marker",high:.88,done:["ride"]},
    "lolly-follow":{line:"Follow the stripe!",hand:"stick",arrow:"marker",high:.92,done:["foot"]},
    "lolly-gap":{line:"Run over the crack!",hand:"stick",arrow:"marker",high:.94,done:["gap"]},
    "lolly-return":{line:"Back to the prints!",hand:"stick",arrow:"marker",high:.9,done:["ride"]},
    "lolly-stick":{line:"Grab the stick!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.32,done:["grip"]},
    "lolly-pull":{line:"Pull it out!",hand:"hold",arrow:"marker",high:1.07,done:["unwind"]},
  },
  marks:{of:3,at:b=>b.x.wound??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"lolly-power",powerFilm:[],pictures:["lolly-1"],
};
