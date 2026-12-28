import type { BossSigns } from "./types.ts";

const corner=(line:string):BossSigns["hints"][string]=>({
  line,sign:"corner",hand:s=>(s.grabTarget??0)<=-2?"grab":"stick",arrow:"marker",high:1,done:["latch"],
});
export const peely:BossSigns={
  hints:{
    "peel-grab":corner("Grab the corner!"),
    "peel-other":corner("Try the other corner!"),
    "peel-pull":{line:"Walk backwards!",part:s=>s.boss?.x.peel??0,sign:"pull",low:true,hand:"stick",arrow:"marker",high:.8,done:["peel"]},
    "peel-pad":{line:"Lead them here!",sign:"corner",low:true,hand:"stick",arrow:"marker",high:.9,done:["caught"]},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:()=>true,
  seek:b=>b.x.m0?{after:.15,hot:true}:null,
  tips:{snap:[{pic:"marker",line:"Dodge the snap!",sign:"away"},{pic:"marker",line:"Pull the loose corner!",sign:"pull"}]},
  power:"peely-power",powerFilm:[],pictures:["peely-1"],
};
