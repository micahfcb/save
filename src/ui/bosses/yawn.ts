import type { BossSigns } from "./types.ts";

const hold:BossSigns["hints"][string]["hand"]=s=>{
  if((s.boss?.x.grip??-1)>=0)return "hold";
  return s.grabTarget===-2||s.grabTarget===-3?"hold":"stick";
};
export const yawn:BossSigns={
  hints:{
    "yawn-tuck":{line:"Tuck him in!",hand:hold,sign:"tuck",low:true,high:3.26,arrow:"marker",done:["tug","tuck"]},
    "yawn-slow":{line:"Hold Grab gently!",hand:hold,high:3.34,done:["tuck"]},
    "yawn-quiet":{line:"Tiptoe around toys!",hand:"stick",sign:"tiptoe",low:true,high:.8,arrow:"marker",done:["lamp","snore"]},
    "yawn-lamp":{line:"Lights out!",hand:s=>s.grabTarget===-4?"grab":"stick",sign:"lamp",high:3.32,arrow:"marker",done:["lamp"]},
    "yawn-wave":{line:"Lead them to pillows!",sign:"tiptoe",hand:"stick",high:.9,low:true,arrow:"marker",done:["caught"]},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:()=>true,
  seek:b=>b.x.m0?{after:.16,hot:true}:null,
  tips:{puff:[{line:"Dodge the sneeze!",pic:"marker",sign:"away"},{line:"Hold Grab gently!",pic:"marker",sign:"tuck"}]},
  power:"yawn-power",powerFilm:[],pictures:["yawn-1"],
};
