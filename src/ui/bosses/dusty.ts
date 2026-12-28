import type { BossSigns } from "./types.ts";

const order:BossSigns["hints"][string]["hand"]=s=>(s.grabTarget??0)<=-2?"grab":"stick";
export const dusty:BossSigns={
  hints:{
    "dusty-arrow":{line:"Grab an arrow!",hand:order,low:true,high:.8,arrow:"marker",done:["order"]},
    "dusty-track":{line:"Follow the road!",hand:order,low:true,high:.9,arrow:"marker",done:["order"]},
    "dusty-retry":{line:"Try another arrow!",sign:"turn",hand:order,low:true,high:.9,done:["order"]},
    "dusty-crater":{line:"Around the crater!",sign:"turn",hand:order,low:true,high:.9,done:["order"]},
    "dusty-park":{line:"Parked!",done:["full","end"]},
    "dusty-watch":{line:"Watch Dusty drive!",done:["step","back","park"]},
    "dusty-wave":{line:"Lead them across!",sign:"go",hand:"stick",low:true,high:.8,arrow:"marker",done:["caught"]},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:()=>true,
  seek:b=>b.x.m0?{after:.14,hot:true}:null,
  tips:{dust:[{line:"Dodge the dust!",pic:"marker",sign:"away"},{line:"Choose an arrow!",pic:"marker",sign:"tile"}]},
  power:"dusty-power",powerFilm:[],pictures:["dusty-1"],
};
