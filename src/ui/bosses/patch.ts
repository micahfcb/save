import type { BossSigns } from "./types.ts";
const grab=(s:import("../../contract.ts").GameState)=>s.grabs==="grab"?"grab":"stick";
export const patch:BossSigns={
  hints:{
    "patch-wave":{line:"Spread the quilt!",hand:"stick",arrow:"marker",high:.89,done:["spread","caught"]},
    "patch-match":{line:"Find the matching patch!",hand:grab,arrow:"marker",high:.98,done:["lift"]},
    "patch-turn":{line:"Turn the patch!",hand:"hold",arrow:"marker",high:1,done:["turn","place"]},
    "patch-lay":{line:"Cover the hole!",hand:"hold",arrow:"marker",high:.98,done:["place"]},
    "patch-pin":{line:"Pin that corner!",hand:grab,arrow:"marker",high:1.24,done:["pin"]},
    "patch-smooth":{line:"Walk out the wrinkles!",hand:"stick",arrow:"marker",high:.8,done:["smooth","button"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"patch-power",powerFilm:[],pictures:["patch-1"],
};
