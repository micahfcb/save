import type { BossSigns } from "./types.ts";

const reach:BossSigns["hints"][string]["hand"]=s=>(s.grabTarget??0)<=-2?"grab":"stick";
export const nelly:BossSigns={
  hints:{
    "nelly-pool":{line:"Lead them into bubbles!",hand:"stick",sign:"dash",low:true,arrow:"marker",high:1,done:["caught"]},
    "nelly-goggles":{line:"Grab the goggles!",hand:reach,sign:"goggles",low:true,arrow:"marker",high:1,done:["on"]},
    "nelly-wipe":{line:"Wipe the goggles!",hand:"grab",sign:"wipe",high:1.5,done:["wipe"]},
    "nelly-look":{line:"Find her bubbles!",hand:"stick",low:true,arrow:"marker",high:.7,done:["found"]},
    "nelly-off":{line:"Goggles off!",hand:"grab",sign:"dash",high:1.6,done:["off"]},
    "nelly-run":{line:"Follow the bubbles!",hand:"stick",low:true,arrow:"marker",high:.8,done:["bubble","touch"]},
    "nelly-bag":{line:"Skip the bag!",hand:"stick",high:1.5,done:["bubble","touch"]},
    "nelly-whirl":{line:"Dodge the whirl!",hand:"stick",high:1,done:["calm"]},
  },
  marks:{of:3,at:b=>b.stage},
  deaf:()=>true,
  seek:b=>b.x.m0?{after:.15,hot:true}:null,
  tips:{splash:[{line:"Follow the bubbles!",pic:"marker",sign:"dash"},{line:"Goggles off to sprint!",pic:"marker",sign:"goggles"}]},
  power:"nelly-power",powerFilm:[],pictures:["nelly-1"],
};
