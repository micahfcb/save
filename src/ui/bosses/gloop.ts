import type { BossSigns } from "./types.ts";
export const gloop:BossSigns={
  hints:{
    "gloop-wave":{line:"Bring the flask!",hand:"stick",arrow:"marker",high:1.48,done:["caught"]},
    "gloop-take":{line:"Pick this flask!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.82,done:["take"]},
    "gloop-pour":{line:"Pour it here!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.22,done:["pour"]},
    "gloop-hold":{line:"Keep pouring!",hand:"hold",arrow:"marker",high:3.62,done:["drop"]},
    "gloop-recover":{line:"Find the spill!",hand:"stick",arrow:"marker",high:1.23,done:["return"]},
  },
  marks:{of:3,at:b=>b.x.rounds??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"gloop-power",powerFilm:[],pictures:["gloop-1"],
};
