import type { BossSigns } from "./types.ts";

export const frank:BossSigns={
  hints:{
    "frank-start":{line:"Step to squirt!",hand:"stick",sign:"pour",low:true,high:.91,arrow:"marker",done:["launch","squirt"]},
    "frank-bun":{line:"Find the long bun!",hand:"stick",sign:"bun",low:true,high:.92,arrow:"marker",done:["squirt","fit"]},
    "frank-bend":{line:"Go around!",hand:"stick",sign:"slide",low:true,high:1,arrow:"marker",done:["squirt","roll-onion"]},
    "frank-wave":{line:"Lead them here!",hand:"stick",sign:"slide",low:true,high:.55,arrow:"marker",done:["caught"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:()=>true,
  seek:b=>b.x.m0?{after:.21,hot:true}:null,
  tips:{sneeze:[{line:"Dodge the sneeze!",pic:"marker",sign:"away"},{line:"Step on a bottle!",pic:"marker",sign:"pour"}]},
  power:"frank-power",powerFilm:[],pictures:["frank-1"],
};
