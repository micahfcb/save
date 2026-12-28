import type { BossSigns } from "./types.ts";
const lace=(s:import("../../contract.ts").GameState)=>s.boss?.x.hold||s.grabs==="grab"?"hold":"stick";

export const giantfoot:BossSigns={
  hints:{
    "giantfoot-wave":{line:"Run to the ring!",hand:"stick",arrow:"marker",high:.84,done:["caught"]},
    "giantfoot-lace":{line:"Hold the lace!",hand:lace,arrow:"marker",high:1.15,done:["grip"]},
    "giantfoot-thread":{line:"Through the eyelet!",hand:lace,arrow:"marker",high:1.23,done:["thread"]},
    "giantfoot-wait":{line:"Wait for lift-off!",hand:lace,arrow:"marker",high:1.16,done:["hop"]},
    "giantfoot-cross":{line:"Under the boot!",hand:lace,arrow:"marker",high:1.12,done:["cross"]},
    "giantfoot-bow":{line:"Loop the lace!",hand:lace,arrow:"marker",high:.88,done:["loop"]},
    "giantfoot-tie":{line:"Let go to tie!",hand:"lift",arrow:"marker",high:1,done:["tied"]},
  },
  marks:{of:3,at:b=>b.x.knots??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"giantfoot-power",powerFilm:[],pictures:["giantfoot-1"],
};
