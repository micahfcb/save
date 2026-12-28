import type { BossSigns } from "./types.ts";
export const stamps:BossSigns={
  hints:{
    "stamps-wave":{line:"Run over letters!",hand:"stick",arrow:"marker",high:1.13,done:["caught"]},
    "stamps-pick":{line:"Pick a parcel!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.46,done:["pick"]},
    "stamps-deliver":{line:"Match its picture!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:2.97,done:["deliver"]},
    "stamps-heavy":{line:"Carry it together!",hand:s=>s.grabs==="grab"?"grab":"stick",arrow:"marker",high:1.56,done:["heavy"]},
  },
  marks:{of:3,at:b=>b.x.rounds??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"stamps-power",powerFilm:[],pictures:["stamps-1"],
};
