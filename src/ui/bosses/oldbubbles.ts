import type { BossSigns } from "./types.ts";
export const oldbubbles:BossSigns={
  hints:{
    "fish-wave":{line:"Use the loop!",hand:"stick",sign:"net",high:.4,low:true,arrow:"marker",done:["caught"]},
    "fish-reel":{line:"Hold to reel!",hand:"hold",sign:"reel",high:5.25,done:["taut","leap"]},
    "fish-loose":{line:"Let go now!",sign:"loose",high:5.5,done:["reel","slip"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:b=>b.act!=="dizzy",
  seek:()=>null,tips:{},power:"oldbubbles-power",powerFilm:[],pictures:["oldbubbles-1"],
};
