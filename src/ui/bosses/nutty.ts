import type { BossSigns } from "./types.ts";
const lid=(s:import("../../contract.ts").GameState)=>s.grabs==="grab"?"grab":"stick";
export const nutty:BossSigns={
  hints:{
    "nutty-wave":{line:"Run to the ring!",hand:"stick",arrow:"marker",high:.83,done:["caught"]},
    "nutty-open":{line:"Open a nut!",hand:lid,arrow:"marker",high:1.84,done:["open"]},
    "nutty-match":{line:"Find its twin!",hand:lid,high:1.77,done:["match","miss"]},
    "nutty-peek":{line:"Follow his eyes!",hand:"stick",arrow:"marker",high:2,done:["open"]},
    "nutty-watch":{line:"Watch the swap!",hand:()=>null,high:1.74,done:["swap"]},
  },
  marks:{of:3,at:b=>b.x.pairs??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"nutty-power",powerFilm:[],pictures:["nutty-1"],
};
