import type { BossSigns } from "./types.ts";

export const launchy:BossSigns={
  hints:{
    "launchy-stage":{line:"Find this size!",hand:s=>s.grabTarget===-2-(s.boss?.x.next??0)?"grab":"stick",low:true,high:2.25,arrow:"marker",done:["lift"]},
    "launchy-stack":{line:"Fit it here!",hand:s=>s.grabTarget===-5?"grab":"stick",sign:"stack",low:true,high:1,arrow:"marker",done:["stack","latch","wrong"]},
    "launchy-bolt":{line:"Grab the bolt!",hand:s=>s.grabTarget===-6?"grab":"stick",sign:"lock",low:true,high:1.38,arrow:"marker",done:["lift","latch"]},
    "launchy-console":{line:"Watch the lights!",hand:s=>s.boss?.parts?.[5]?.act==="count"?null:"stick",low:true,high:2.4,arrow:"marker",done:["zero"]},
    "launchy-zero":{line:"Green! Tap Grab!",hand:s=>s.grabTarget===-7?"grab":"stick",sign:"launch",high:2.5,arrow:"marker",done:["ignite","launch"]},
    "launchy-wave":{line:"Lead them here!",hand:"stick",sign:"launch",low:true,high:.85,arrow:"marker",done:["caught"]},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:()=>true,
  seek:b=>b.x.m0?{after:.16,hot:true}:null,
  tips:{vent:[{line:"Dodge the steam!",pic:"marker",sign:"away"},{line:"Fit the pieces!",pic:"marker",sign:"stack"}]},
  power:"launchy-power",powerFilm:[],pictures:["launchy-1"],
};
