import type { BossSigns } from "./types.ts";
export const balance:BossSigns={
  hints:{
    "balance-wave":{line:"Tip the plate!",hand:"stick",arrow:"marker",high:1.2,done:["caught"]},
    "balance-tilt":{line:"Stand on this side!",hand:"stick",arrow:"marker",high:1.16,done:["tilt"]},
    "balance-counter":{line:"Balance the weight!",hand:"stick",arrow:"marker",high:1.11,done:["tip"]},
    "balance-level":{line:"Keep it steady!",hand:"stick",arrow:"marker",high:1.18,done:["land"]},
    "balance-nudge":{line:"Kick the weight!",hand:"action",arrow:"marker",high:1.82,done:["weight"]},
  },
  marks:{of:3,at:b=>b.x.rounds??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"balance-power",powerFilm:[],pictures:["balance-1"],
};
