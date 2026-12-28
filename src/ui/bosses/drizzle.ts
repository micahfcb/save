import type { BossSigns } from "./types.ts";
import type { GameState } from "../../contract.ts";

const reach=(s:GameState)=>s.grabs==="grab"?"hold":"stick";
export const drizzle:BossSigns={
  hints:{
    "drizzle-wave":{line:"Run to the ring!",hand:"stick",arrow:"marker",high:.88,done:["caught"]},
    "drizzle-lamp":{line:"Hold the lamp!",hand:reach,arrow:"marker",high:1.38,done:["grip"]},
    "drizzle-aim":{line:"Light the rain!",hand:"hold",arrow:"marker",high:1.21,done:["shine"]},
    "drizzle-rain":{line:"Hold the rope!",hand:reach,arrow:"marker",high:1.01,done:["grip"]},
    "drizzle-trace":{line:"Trace the rainbow!",hand:"hold",arrow:"marker",high:.89,done:["band"]},
    "drizzle-join":{line:"Join the ends!",hand:"hold",arrow:"marker",high:.96,done:["join"]},
    "drizzle-release":{line:"Let go!",hand:"lift",arrow:"marker",high:.98,done:["slide"]},
  },
  marks:{of:3,at:b=>b.x.rainbows??0},deaf:b=>b.act!=="dizzy",seek:()=>null,
  tips:{},power:"drizzle-power",powerFilm:[],pictures:["drizzle-1"],
};
