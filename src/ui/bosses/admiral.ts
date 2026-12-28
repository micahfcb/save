import type { BossSigns } from "./types.ts";
const grab=(s:import("../../contract.ts").GameState)=>s.grabs==="grab"?"grab":"stick";

export const admiral:BossSigns={
  hints:{
    "admiral-wave":{line:"Run to a tap!",hand:"stick",arrow:"marker",high:1.44,done:["tap"]},
    "admiral-hot":{line:"Turn the red tap!",hand:grab,arrow:"marker",high:1.43,done:["tap"]},
    "admiral-cold":{line:"Turn the blue tap!",hand:grab,arrow:"marker",high:1.43,done:["tap"]},
    "admiral-board":{line:"Grab the boat!",hand:grab,arrow:"marker",high:2.15,done:["board"]},
    "admiral-steer":{line:"Hold and steer!",hand:"hold",arrow:"marker",high:.96,done:["gate"]},
    "admiral-pull":{line:"Grab the plug!",hand:grab,arrow:"marker",high:1.12,done:["plug"]},
    "admiral-haul":{line:"Hold and pull!",hand:"hold",arrow:"marker",high:1.17,done:["drain"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"admiral-power",powerFilm:[],pictures:["admiral-1"],
};
