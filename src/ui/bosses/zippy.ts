import type { BossSigns } from "./types.ts";

const grab:BossSigns["hints"][string]["hand"]=s=>(s.grabTarget??0)<=-2?"grab":"stick";
export const zippy:BossSigns={
  hints:{
    "zip-wave":{line:"Lead them across!",sign:"zip",hand:"stick",arrow:"marker",low:true,high:.85,done:["caught"]},
    "zip-grab":{line:"Grab the zipper!",sign:"take",hand:grab,arrow:"marker",low:true,high:1,done:["latch"]},
    "zip-run":{line:"Follow the teeth!",sign:"zip",hand:"stick",arrow:"marker",low:true,high:1,done:["glide","shut"]},
    "zip-back":{line:"Pull back a little!",sign:"back",hand:"stick",arrow:"marker",low:true,high:1,done:["free"]},
    "zip-next":{line:"Grab the next zipper!",sign:"take",hand:grab,arrow:"marker",low:true,high:1,done:["latch"]},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:()=>true,
  seek:b=>b.x.m0?{after:.16,hot:true}:null,
  tips:{nip:[{line:"Dodge the snap!",pic:"marker",sign:"away"},{line:"Run along the teeth!",pic:"marker",sign:"zip"}]},
  power:"zippy-power",powerFilm:[],pictures:["zippy-1"],
};
