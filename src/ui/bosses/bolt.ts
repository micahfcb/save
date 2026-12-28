import type { BossSigns } from "./types.ts";
export const bolt:BossSigns={
  hints:{
    "bolt-wave":{line:"Run the handle around!",hand:"stick",arrow:"marker",high:1.25,done:["caught"]},
    "bolt-grip":{line:"Grab the handle!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.53,done:["grip"]},
    "bolt-turn":{line:"Walk it around!",hand:"hold",arrow:"marker",high:1.07,done:["turn"]},
    "bolt-oil":{line:"Oil the screw!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.48,done:["lube"]},
    "bolt-washer":{line:"Fit the ring!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.29,done:["seat"]},
  },
  marks:{of:3,at:b=>b.x.rounds??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"bolt-power",powerFilm:[],pictures:["bolt-1"],
};
