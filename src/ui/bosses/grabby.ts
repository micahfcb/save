import type { BossSigns } from "./types.ts";

export const grabby:BossSigns={
  hints:{
    "grabby-bait":{line:"Wait by Big Bear!",hand:s=>{
      const h=s.units.find(u=>u.id===s.active),p=s.hintAt;
      return h&&p&&Math.hypot(h.pos[0]-p[0],h.pos[2]-p[2])<.76?null:"stick";
    },sign:"wait",low:true,high:2.24,arrow:"marker",done:["lock","grip"]},
    "grabby-away":{line:"Leave the ring!",hand:"stick",low:true,high:.30,arrow:"marker",done:["grip","miss","snap"]},
    "grabby-wave":{line:"Bounce them!",hand:"stick",sign:"bounce",low:true,high:.81,arrow:"marker",done:["caught"]},
  },
  marks:{of:3,at:b=>b.stage},deaf:()=>true,
  seek:b=>b.x.m0?{after:.2,hot:true}:null,
  tips:{drop:[{line:"Wait by Big Bear!",pic:"marker",sign:"wait"},{line:"Leave the ring!",pic:"marker",sign:"leave"}]},
  power:"grabby-power",powerFilm:[],pictures:["grabby-1"],
};
